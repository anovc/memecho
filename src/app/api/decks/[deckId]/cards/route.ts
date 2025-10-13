//src\app\api\decks\[deckId]\cards\route.ts
import { auth } from "@/lib/auth";
import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import * as z from "zod";
import { createFlashcardSchema } from "@/lib/zod-schemas/flashcard";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ deckId: string }> }
) {
  const { deckId: deckIdRaw } = await params;
  const deckIdParsed = z.cuid().safeParse(deckIdRaw);

  if (!deckIdParsed.success)
    return NextResponse.json(
      {
        success: false,
        message: "Invalid deckId",
        errors: deckIdParsed.error.flatten().fieldErrors,
      },
      { status: 422 }
    );

  const deckId = deckIdParsed.data;

  const session = await auth.api.getSession({ headers: request.headers });
  const userId = session?.user.id;

  if (!userId)
    return NextResponse.json(
      {
        success: false,
        message: "You must be logged in",
      },
      { status: 401 }
    );

  try {
    const deck = await prisma.deck.findFirst({
      where: {
        id: deckId,
        deletedAt: null,
        OR: [{ ownerId: userId }, { isPublic: true }],
      },
      select: { id: true },
    });

    if (!deck)
      return NextResponse.json(
        {
          success: false,
          message: "Deck don't exist or you don't have a permission",
        },
        { status: 404 }
      );

    const cards = await prisma.flashcard.findMany({
      where: { deckId, deletedAt: null },
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      select: {
        id: true,
        front: true,
        back: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({ success: true, data: cards }, { status: 200 });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { success: false, message: "Database error" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ deckId: string }> }
) {
  const { deckId: deckIdRaw } = await params;
  const deckIdParsed = z.cuid().safeParse(deckIdRaw);

  if (!deckIdParsed.success) {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid deckId",
        errors: deckIdParsed.error.flatten().fieldErrors,
      },
      { status: 422 }
    );
  }

  const deckId = deckIdParsed.data;

  const session = await auth.api.getSession({ headers: request.headers });
  const userId = session?.user.id;

  if (!userId) {
    return NextResponse.json(
      {
        success: false,
        message: "You must be logged in",
      },
      { status: 401 }
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { success: false, message: "Invalid JSON payload" },
      { status: 400 }
    );
  }
  const result = createFlashcardSchema.safeParse(payload);

  if (!result.success) {
    return NextResponse.json(
      {
        success: false,
        message: "Error parsing body",
        errors: result.error.flatten().fieldErrors,
      },
      { status: 422 }
    );
  }

  const { data: valid } = result;

  try {
    const deck = await prisma.deck.findFirst({
      where: { id: deckId, deletedAt: null, ownerId: userId },
      select: { id: true },
    });

    if (!deck) {
      return NextResponse.json(
        {
          success: false,
          message: `Deck ${deckId} not found or you don’t have permission.`,
        },
        { status: 404 }
      );
    }
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      {
        success: false,
        message: "Couldn't access DB.",
      },
      { status: 500 }
    );
  }
  
  let flashcard;
  try {
    flashcard = await prisma.flashcard.create({
      data: {
        front: valid.front,
        back: valid.back,
        ownerId: userId,
        deckId,
      },
      select: { id: true },
    });

  } catch (e) {
    console.error(e);
    return NextResponse.json(
      {
        success: false,
        message: "Couldn't access DB.",
      },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { success: true, message: `Flashcard created`, data: { id: flashcard.id } },
    { status: 201 }
  );
}
