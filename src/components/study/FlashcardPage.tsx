//src\components\FlashcardPage.tsx
"use client";

import { useState, useTransition, useEffect, useRef } from "react";
import Flashcard from "./Flashcard";
// import FlashcardBar from "./FlashcardBar";
import EmptyDeck from "./EmptyDeck";
import NoDueCards from "./NoDueCards";
import { DeckWithCards } from "@/types/types";
import { fsrs, Rating, reviveCard } from "@/lib/fsrs";
import { useRouter } from "next/navigation";
import CreateFlashcardModal from "../modals/CreateFlashcardModal";
import type { Response as ReviewResponse } from "@prisma/client";
import { DueCard } from "@/types/types";
import toast from "react-hot-toast";

export default function FlashcardsPage({
  deck,
  dueCards: initialDue,
  nextUpcoming,
}: {
  deck: DeckWithCards;
  dueCards: DueCard[];
  nextUpcoming: Date | string | null;
}) {
  const router = useRouter();

  const [, startTransition] = useTransition();

  const [dueCards, setDueCards] = useState(() =>
    initialDue.map((c) => ({ ...c, fsrsState: reviveCard(c.fsrsState) }))
  );
  const [nextDues, setNextDues] = useState<Record<ReviewResponse, Date> | null>(
    null
  );

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const triggerCreateRef = useRef<HTMLElement | null>(null);

  function openCreateModal() {
    triggerCreateRef.current = document.activeElement as HTMLElement | null;
    setCreateModalOpen(true);
  }

  function closeCreateModal() {
    setCreateModalOpen(false);
    triggerCreateRef.current?.focus();
  }

  function handleCreated() {
    setCreateModalOpen(false);
    router.refresh();
    triggerCreateRef.current?.focus();
  }

  useEffect(() => {
    if (!dueCards.length) return;
    const card = dueCards[0];
    if (!card.fsrsState) return;

    const now = new Date();
    const scheduling = fsrs.repeat(card.fsrsState, now);

    setNextDues({
      AGAIN: scheduling[Rating.Again].card.due,
      HARD: scheduling[Rating.Hard].card.due,
      GOOD: scheduling[Rating.Good].card.due,
      EASY: scheduling[Rating.Easy].card.due,
    });
  }, [dueCards]);

  // Empty deck
  if (deck.cards.length === 0)
    return (
      <>
        <EmptyDeck deck={deck} onCreate={openCreateModal} />
        <CreateFlashcardModal
          deck={deck}
          isOpen={createModalOpen}
          onClose={closeCreateModal}
          onSuccess={handleCreated}
        />
      </>
    );

  // No due cards
  if (dueCards.length === 0) {
    const nextDue = nextUpcoming ? new Date(nextUpcoming) : undefined;

    return (
      <>
        <NoDueCards
          deckId={deck.id}
          onCreate={openCreateModal}
          nextDue={nextDue ? new Date(nextDue) : undefined}
        />
        <CreateFlashcardModal
          deck={deck}
          isOpen={createModalOpen}
          onClose={closeCreateModal}
          onSuccess={handleCreated}
        />
      </>
    );
  }

  const [activeCard, ...queueRest] = dueCards;

  function handleReview(cardId: string, response: ReviewResponse) {
    // optimistic dequeue with rollback support
    setDueCards(queueRest);

    startTransition(async () => {
      try {
        const res = await fetch(`/api/cards/${cardId}/review`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            response,
            answeredAt: new Date().toISOString(),
          }),
        });

        if (!res.ok) {
          // rollback
          setDueCards((prev) => [activeCard, ...prev]);
          console.error("Review failed", await res.text());
          toast.error("Couldn’t save review. Try again.");
        }
      } catch (err) {
        // rollback on network error
        setDueCards((prev) => [activeCard, ...prev]);
        console.error("Review failed", err);
        toast.error("Network error. Try again.");
      }
    });
  }

  return (
    <div className="flex flex-col items-center">
      <div className="my-5">
        <span className="text-xl">{deck.title}</span>
      </div>
      <div className="w-full max-w-sm px-3">
        <Flashcard card={activeCard} onReview={handleReview} nextDues={nextDues} />
      </div>
    </div>
  );
}
