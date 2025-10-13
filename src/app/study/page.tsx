//src\app\study\page.tsx

import { prisma } from "@/lib/prisma";
import FlashcardsPage2 from "@/components/study/FlashcardPage2";
import { requireAuth } from "@/lib/auth/requireAuth";
import { DueCard } from "@/types/types";
import type { Card as FsrsCard } from "ts-fsrs";
import { createEmptyCard } from "ts-fsrs";

export default async function StudyAllDecks() {
  const session = await requireAuth();
  const userId = session.user.id;

  const now = new Date();
  
  const saved = await prisma.savedDeck.findMany({
    where: { userId },
    select: { deckId: true}
  })
  
  const savedDeckIds = saved.map((deck) => deck.deckId);
  
  

  const [progressDue, nextUpcoming] = await prisma.$transaction([
    prisma.cardProgress.findMany({
      where: {
        userId,
        nextDue: { lte: now },
        card: { deletedAt: null, deck: { deletedAt: null, OR: [{ ownerId: userId }, { id: { in: savedDeckIds } }] } },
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
      orderBy: [{ nextDue: "asc" }, { cardId: "asc" }],
    }),

    prisma.cardProgress.findFirst({
      where: {
        userId,
        nextDue: { gt: now },
        card: { deletedAt: null, deck: { deletedAt: null, OR: [{ ownerId: userId }, { id: { in: savedDeckIds } }] } },
      },
      orderBy: { nextDue: "asc" },
      select: { nextDue: true },
    }),
  ]);

  const dueCards: DueCard[] = progressDue.map((p) => ({
    id: p.card.id,
    front: p.card.front,
    back: p.card.back,
    fsrsState: p.fsrsState as unknown as FsrsCard, // revive on the client
    deck: { id: p.card.deck.id, title: p.card.deck.title },
  }));
  
  const newRaw = await prisma.flashcard.findMany({
    where: {
      deletedAt: null,
      deck: { deletedAt: null, OR: [{ ownerId: userId }, { id: { in: savedDeckIds } }]},
      progress: { none: { userId } },
    },
    include: {
      deck: { select: { id: true, title: true } },
    },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    
  });
  
  const seededNow = now;
  const newCards: DueCard[] = newRaw.map((c) => ({
    id: c.id,
    front: c.front,
    back: c.back,
    fsrsState: createEmptyCard(seededNow) as unknown as FsrsCard,
    deck: { id: c.deck.id, title: c.deck.title },
  }));

  const allStudyCards: DueCard[] = [...dueCards, ...newCards];
  
  return (
    <FlashcardsPage2
      dueCards={allStudyCards}
      nextUpcoming={nextUpcoming?.nextDue ?? null}
    />
  );
}

