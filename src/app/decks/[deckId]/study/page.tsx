//src\app\decks\[deckId]\study\page.tsx

import { prisma } from "@/lib/prisma";
import FlashcardsPage from "@/components/study/FlashcardPage";
import type { Card as FsrsCard } from "ts-fsrs";
import { requireAuth } from "@/lib/auth/requireAuth";
import { notFound } from "next/navigation";
import { DueCard } from "@/types/types";
import { createEmptyCard } from "ts-fsrs";

export default async function StudyDeck({
  params,
}: {
  params: Promise<{ deckId: string }>;
}) {
  const session = await requireAuth();
  const userId = session?.user.id;

  const { deckId } = await params;
  const now = new Date();

  const [deck, dueProgress, unseen] = await prisma.$transaction([
    prisma.deck.findFirst({
      where: {
        id: deckId,
        deletedAt: null,
        OR: [{ ownerId: userId }, { isPublic: true }],
      },
      include: {
        cards: { where: { deletedAt: null } },
      },
    }),
    prisma.cardProgress.findMany({
      where: {
        userId,
        card: { deckId, deletedAt: null, deck: { deletedAt: null } },
        nextDue: { lte: now },
      },
      include: {
        card: {
          select: {
            id: true,
            front: true,
            back: true,
            deck: { select: { id: true, title: true } }, 
          },
        },
      },
      orderBy: { nextDue: "asc" },
    }),
    prisma.flashcard.findMany({
      where: {
        deckId,
        deletedAt: null,
        progress: { none: { userId } }, 
      },
      select: {
        id: true,
        front: true,
        back: true,
        deck: { select: { id: true, title: true } },
      },
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      take: 50, // optional
    }),
  ]);


  if (!deck) notFound();

  // Due from existing progress
  const progressedDue: DueCard[] = dueProgress.map((p) => ({
    id: p.card.id,
    front: p.card.front,
    back: p.card.back,
    fsrsState: p.fsrsState as unknown as FsrsCard,
    deck: { id: p.card.deck.id, title: p.card.deck.title },
  }));

  // Treating unseen as "new"
  const newAsDue: DueCard[] = unseen.map((c) => ({
    id: c.id,
    front: c.front,
    back: c.back,
    fsrsState: createEmptyCard(now) as unknown as FsrsCard,
    deck: { id: c.deck.id, title: c.deck.title },
  }));

  const initialDue: DueCard[] = [...progressedDue, ...newAsDue];
  
  const nextUpcoming = await prisma.cardProgress.findFirst({
    where: {
      userId,
      card: { deckId, deletedAt: null, deck: { deletedAt: null } },
      nextDue: { gt: now },
    },
    orderBy: { nextDue: "asc" },
    select: { nextDue: true },
  });

  return <FlashcardsPage deck={deck} dueCards={initialDue} nextUpcoming={nextUpcoming?.nextDue ?? null}
/>;
}
