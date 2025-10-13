//src\app\api\decks\route.ts
import { auth } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createDeckSchema } from "@/lib/zod-schemas/deck";

export async function GET(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers });

  const userId = session?.user.id;

  if (!userId) {
    return NextResponse.json(
      { success: false, message: "You must be logged in" },
      { status: 401 }
    );
  }

  const decks = await prisma.deck.findMany({
    where: { ownerId: userId, deletedAt: null },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      description: true,
      isPublic: true,
      topicId: true,
      createdAt: true,
      updatedAt: true,
      _count: { select: { cards: true } },
    },
  });

  return NextResponse.json({ success: true, data: decks }, { status: 200 });
}

export async function POST(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers });

  const userId = session?.user.id;

  if (!userId) {
    return NextResponse.json(
      { success: false, message: "You must be logged in" },
      { status: 401 }
    );
  }

  let payload: unknown;

  try {
    payload = await request.json();
  } catch (e) {
    console.error(e)
    return NextResponse.json(
      { success: false, message: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const result = createDeckSchema.safeParse(payload);

  if (!result.success) {
    return NextResponse.json({
      success: false,
      message: "Error parsing body",
      errors: result.error.flatten().fieldErrors,
    }, { status: 422});
  }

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
    const newDeck = await prisma.deck.create({
      data: {
        title,
        ...(description !== undefined ? { description } : {}),
        ...(typeof isPublic === "boolean" ? { isPublic } : {}),
        ...(topicId ? { topicId } : {}),
        ownerId: userId,
      },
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
      { success: true, message: "New deck created", data: newDeck },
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
