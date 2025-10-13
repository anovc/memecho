//src\app\api\decks\[deckId]\save\route.ts
import { auth } from "@/lib/auth";
import { NextResponse, NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ deckId: string }> }
) {
  const { deckId } = await params;

  if (!deckId)
    return NextResponse.json(
      {
        success: false,
        message: "Deck doesn't exist or you don't have a permission",
      },
      { status: 404 }
    );

  const session = await auth.api.getSession({ headers: request.headers });

  const userId = session?.user.id;

  if (!userId)
    return NextResponse.json(
      { success: false, message: "You must be logged in" },
      { status: 401 }
    );

  const deck = await prisma.deck.findFirst({
    where: {
      id: deckId,
      deletedAt: null,
      isPublic: true,
    },
    select: { id: true, ownerId: true },
  });
  if (!deck) {
    return NextResponse.json(
      {
        success: false,
        message: "Deck doesn't exist or you don't have permission",
      },
      { status: 404 }
    );
  }

  if (deck.ownerId === userId) {
    return NextResponse.json(
      {
        success: false,
        message: "You already own this deck—no need to save it.",
      },
      { status: 400 }
    );
  }

  try {
    const savedDeck = await prisma.savedDeck.upsert({
      where: { userId_deckId: { userId, deckId } },
      update: {},
      create: { userId, deckId },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Deck saved",
        data: { savedDeck },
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
  { params }: { params: Promise<{ deckId: string }> }
) {
  const { deckId } = await params;

  if (!deckId)
    return NextResponse.json(
      {
        success: false,
        message: "Deck doesn't exist or you don't have a permission",
      },
      { status: 404 }
    );

  const session = await auth.api.getSession({ headers: request.headers });

  const userId = session?.user.id;

  if (!userId)
    return NextResponse.json(
      { success: false, message: "You must be logged in" },
      { status: 401 }
    );

  try {
    await prisma.savedDeck.deleteMany({
      where: { userId, deckId },
    });

    return new Response(null, { status: 204 });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      {
        success: false,
        message: "Database error",
      },
      { status: 500 }
    );
  }
}
