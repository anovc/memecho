import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { createTopicSchema } from "@/lib/zod-schemas/topic";
import { prisma } from "@/lib/prisma";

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
    console.error(e);
    return NextResponse.json(
      { success: false, message: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const result = createTopicSchema.safeParse(payload);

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

  const { title, description } = result.data;

  try {
    const newTopic = await prisma.topic.create({
      data: { title, description, ownerId: userId },
    });

    return NextResponse.json(
      { success: true, message: "Topic successfully created", data: newTopic },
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
