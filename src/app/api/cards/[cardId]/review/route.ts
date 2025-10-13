//src\app\api\cards\[cardId]\review\route.ts
import { NextRequest, NextResponse } from "next/server";
import { Response as ReviewResponse } from "@prisma/client";
import * as z from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Rating, Grade, createEmptyCard } from "ts-fsrs";
import { fsrs, reviveCard } from "@/lib/fsrs";

// map Prisma’s Response → TS‑FSRS Rating
const responseToRating: Record<ReviewResponse, Rating> = {
  AGAIN: Rating.Again,
  HARD: Rating.Hard,
  GOOD: Rating.Good,
  EASY: Rating.Easy,
};

const BodySchema = z.object({
  response: z.nativeEnum(ReviewResponse),
  answeredAt: z.string().datetime().optional(),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ cardId: string }> }
) {
  const { cardId: cardIdRaw } = await params;

  const cardIdParsed = z.cuid().safeParse(cardIdRaw);

  if (!cardIdParsed.success)
    return NextResponse.json(
      {
        success: false,
        message: "Invalid cardId",
        errors: cardIdParsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );

  const cardId = cardIdParsed.data;

  const session = await auth.api.getSession({ headers: request.headers });
  const userId = session?.user.id;

  if (!userId)
    return NextResponse.json(
      { success: false, message: "You must be logged in" },
      { status: 401 }
    );

  let body: z.infer<typeof BodySchema>;

  try {
    const json = await request.json();
    const parsed = BodySchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid payload",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 422 }
      );
    }

    body = parsed.data;
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { success: false, message: "Invalid payload" },
      { status: 400 }
    );
  }

  const flashcard = await prisma.flashcard.findFirst({
    where: {
      id: cardId,
      deletedAt: null,
      deck: {
        deletedAt: null,
        OR: [{ ownerId: userId }, { isPublic: true }],
      },
    },
    select: { id: true, deckId: true },
  });

  if (!flashcard)
    return NextResponse.json(
      {
        success: false,
        message: "Card not found or you don't have a permission",
      },
      { status: 404 }
    );

  const existingProgress = await prisma.cardProgress.findUnique({
    where: { userId_cardId: { userId, cardId } },
    select: { fsrsState: true },
  });
  
  const now = body.answeredAt ? new Date(body.answeredAt) : new Date();
  const oldState = existingProgress
    ? reviveCard(existingProgress.fsrsState)
    : createEmptyCard(now);

  const rating: Rating = responseToRating[body.response];
  const grade = rating as Grade;
  const { card: newState } = fsrs.next(oldState, now, grade);

  try {
    const [review] = await prisma.$transaction([
      prisma.review.create({
        data: {
          userId,
          cardId,
          answeredAt: now,
          response: body.response,
          fsrsState: JSON.parse(JSON.stringify(newState)),
          nextDue: newState.due,
        },
        select: { id: true },
      }),
      prisma.cardProgress.upsert({
        where: { userId_cardId: { userId, cardId } },
        update: {
          fsrsState: JSON.parse(JSON.stringify(newState)),
          nextDue: newState.due,
        },
        create: {
          userId,
          cardId,
          fsrsState: JSON.parse(JSON.stringify(newState)),
          nextDue: newState.due,
        },
      }),
    ]);


    return NextResponse.json(
      {
        success: true,
        message: "Review saved",
        data: {
          cardId,
          reviewId: review.id,
          response: body.response,
          answeredAt: now.toISOString(),
          nextDue: newState.due.toISOString(),
        },

      },
      { status: 201 }
    );
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { success: false, message: "Database error" },
      { status: 500 }
    );
  }
}
