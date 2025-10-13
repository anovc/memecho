//src\app\api\decks\[deckId]\route.ts
import { auth } from "@/lib/auth";
import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { createDeckSchema } from "@/lib/zod-schemas/deck";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ deckId: string }> }
) {
  const { deckId } = await params;

  if (!deckId)
    return NextResponse.json(
      { success: false, message: "Invalid deckId" },
      { status: 400 }
    );

  const session = await auth.api.getSession({ headers: request.headers });

  const userId = session?.user.id;

  if (!userId)
    return NextResponse.json(
      { success: false, message: "You must be logged in" },
      { status: 401 }
    );

  try {
    const deck = await prisma.deck.findFirst({
      where: { id: deckId, ownerId: userId, deletedAt: null },
      select: {
        id: true,
        title: true,
        description: true,
        isPublic: true,
        createdAt: true,
        updatedAt: true,
        deletedAt: true,
        topicId: true,
      },
    });

    if (!deck)
      return NextResponse.json(
        {
          success: false,
          message: "Deck doesn't exist or you don't have a permission",
        },
        { status: 404 }
      );

    return NextResponse.json({ success: true, data: deck }, { status: 200 });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { success: false, message: "DB error" },
      { status: 500 }
    );
  }
}

export async function PATCH(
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

  let payload: unknown;

  try {
    payload = await request.json();
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { success: false, message: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const result = createDeckSchema.partial().safeParse(payload);

  if (!result.success)
    return NextResponse.json(
      {
        success: false,
        message: "Errors parsing body",
        errors: result.error.flatten().fieldErrors,
      },
      { status: 422 }
    );

  const { title, description, isPublic, topicId } = result.data;

  if (topicId) {
    try {
      const topic = await prisma.topic.findFirst({
        where: { id: topicId, ownerId: userId, deletedAt: null },
      });

      if (!topic) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid or unauthorized topicId",
          },
          { status: 403 }
        );
      }
    } catch (e) {
      console.error(e);
      return NextResponse.json(
        { success: false, message: "Database error" },
        { status: 500 }
      );
    }
  }

  try {
    const result = await prisma.deck.updateMany({
      where: { id: deckId, ownerId: userId, deletedAt: null },
      data: {
        title,
        ...(description !== undefined ? { description } : {}),
        ...(typeof isPublic == "boolean" ? { isPublic } : {}),
        ...(topicId ? { topicId } : {}),
      },
    });

    if (result.count === 0)
      return NextResponse.json(
        { success: false, message: "Not found or forbidden" },
        { status: 404 }
      );

    const updatedDeck = await prisma.deck.findUnique({
      where: { id: deckId },
      select: {
        id: true,
        title: true,
        description: true,
        isPublic: true,
        topicId: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Deck successfully updated",
        data: updatedDeck,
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

  const session = await auth.api.getSession({
    headers: request.headers,
  });

  const userId = session?.user.id;

  if (!userId)
    return NextResponse.json(
      { success: false, message: "You must be logged in" },
      { status: 401 }
    );

  try {
    const updateRes  = await prisma.deck.updateMany({
      where: { id: deckId, deletedAt: null, ownerId: userId },
      data: { deletedAt: new Date() },
    });

    if (updateRes.count === 0)
      return NextResponse.json(
        {
          success: false,
          message: "Deck doesn't exist or you don't have a permission",
        },
        { status: 404 }
      );

    return new Response(null, { status: 204 });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { success: false, message: "Database error" },
      { status: 500 }
    );
  }
}
