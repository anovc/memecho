//src\app\decks\[deckId]\edit\page.tsx
"use server";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import FlashcardList from "./FlashcardList";
import { requireAuth } from "@/lib/auth/requireAuth";
import { EditableCard } from "@/types/types";

export default async function EditDeckPage({
  params,
}: {
  params: Promise<{ deckId: string }>;
}) {
  const session = await requireAuth();
  const userId = session?.user.id;

  const { deckId } = await params;

  if (!deckId || deckId === "undefined") {
    notFound();
  }

  const deck = await prisma.deck.findFirst({
    where: { id: deckId, deletedAt: null, ownerId: userId },
  });

  if (!deck) return notFound();

  const raw = await prisma.flashcard.findMany({
    where: { deckId, deletedAt: null },
    select: {
      id: true,
      front: true,
      back: true,
      progress: {
        where: { userId },
        select: { nextDue: true },
        take: 1,
      },
    },
    orderBy: { createdAt: "asc" },
  });
  
  const flashcards: EditableCard[] = raw.map((c) => ({
    id: c.id,
    front: c.front,
    back: c.back,
    nextDue: c.progress[0]?.nextDue ?? null,
  }));

  return (
    <div className="container mx-auto py-4 max-w-4xl">
      <FlashcardList deck={deck} flashcards={flashcards} />
    </div>
  );
}
