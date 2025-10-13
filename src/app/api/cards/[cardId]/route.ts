//src\app\api\cards\[cardId]\route.ts
import { auth } from "@/lib/auth";
import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import * as z from "zod";
import { createFlashcardSchema } from "@/lib/zod-schemas/flashcard";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ cardId: string }> }
) {
  const session = await auth.api.getSession({ headers: request.headers });
  const userId = session?.user.id;

  if (!userId)
    return NextResponse.json(
      { success: false, message: "You must be logged in" },
      { status: 401 }
    );

  const { cardId: cardIdRaw } = await params;
  const cardIdParsed = z.cuid().safeParse(cardIdRaw);

  if (!cardIdParsed.success)
    return NextResponse.json(
      {
        success: false,
        message: "Invalid card ID",
        errors: cardIdParsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );

  const cardId = cardIdParsed.data;

  try {
    const card = await prisma.flashcard.findFirst({
      where: { id: cardId, ownerId: userId, deletedAt: null },
      select: {
        id: true,
        front: true,
        back: true,
        isPublic: true,
      },
    });

    if (!card)
      return NextResponse.json(
        {
          success: false,
          message: "Card doesn't exist or you don't have a permission",
        },
        { status: 404 }
      );

    return NextResponse.json({ success: true, data: card }, { status: 200 });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { success: false, message: "Database error" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ cardId: string }> }
) {
  const session = await auth.api.getSession({ headers: request.headers });
  const userId = session?.user.id;

  if (!userId)
    return NextResponse.json(
      { success: false, message: "You must be logged in" },
      { status: 401 }
    );

  const { cardId: cardIdRaw } = await params;
  const cardIdParsed = z.cuid().safeParse(cardIdRaw);

  if (!cardIdParsed.success)
    return NextResponse.json(
      {
        success: false,
        message: "Invalid card ID",
        errors: cardIdParsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );

  const cardId = cardIdParsed.data;

  let payload: unknown;

  try {
    payload = await request.json();
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { succes: false, message: "Invalid payload data" },
      { status: 400 }
    );
  }

  const result = createFlashcardSchema.partial().safeParse(payload);

  if (!result.success)
    return NextResponse.json(
      { success: false, message: "Errors parsing body" },
      { status: 422 }
    );

  const { front, back } = result.data;

  try {
    const result = await prisma.flashcard.updateMany({
      where: { id: cardId, ownerId: userId, deletedAt: null },
      data: { front, back },
    });

    if (result.count === 0)
      return NextResponse.json(
        { succes: false, message: "Not found or forbidden" },
        { status: 404 }
      );

    const updatedCard = await prisma.flashcard.findUnique({
      where: { id: cardId },
      select: {
        id: true,
        front: true,
        back: true,
        isPublic: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Flashcard successfully updated",
        data: updatedCard,
      },
      { status: 200 }
    );
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { success: false, message: "Database error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ cardId: string }> }
) {
  const session = await auth.api.getSession({ headers: request.headers });
  const userId = session?.user.id;

  if (!userId)
    return NextResponse.json(
      { success: false, message: "You must be logged in" },
      { status: 401 }
    );

  const { cardId: cardIdRaw } = await params;
  const cardIdParsed = z.cuid().safeParse(cardIdRaw);

  if (!cardIdParsed.success)
    return NextResponse.json(
      {
        success: false,
        message: "Invalid card ID",
        errors: cardIdParsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );

  const cardId = cardIdParsed.data;

  try {
    const res = await prisma.flashcard.updateMany({
      where: { id: cardId, ownerId: userId, deletedAt: null },
      data: { deletedAt: new Date() },
    });

    if (res.count === 0) {
      return NextResponse.json(
        { success: false, message: "Card not found" },
        { status: 404 }
      );
    }

    return new NextResponse(null, { status: 204 });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { success: false, message: "Database error" },
      { status: 500 }
    );
  }
}
