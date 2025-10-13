//src\components\study\FlashcardPage2.tsx
"use client";

import { useState, useTransition, useEffect } from "react";
import Flashcard from "./Flashcard";
import NoDueCards from "./NoDueCards";
import { fsrs, Rating } from "@/lib/fsrs";
import type { Response as ReviewResponse } from "@prisma/client";
import { DueCard } from "@/types/types";
import { reviveCard } from "@/lib/fsrs";
import toast from "react-hot-toast";

export default function FlashcardsPage2({ dueCards: initialDue, nextUpcoming }: {  dueCards: DueCard[], nextUpcoming: Date | string | null }) {
  const [, startTransition] = useTransition();
  
  const [dueCards, setDueCards] = useState(
    () => initialDue.map(c => ({ ...c, fsrsState: reviveCard(c.fsrsState) }))
  );
  const [nextDues, setNextDues] = useState<
    Record<ReviewResponse, Date> | null
  >(null);
  
  useEffect(() => {
    if (!dueCards.length) return;
    const card = dueCards[0];
    if (!card.fsrsState) return;

    const now = new Date();
    const scheduling = fsrs.repeat(card.fsrsState, now);

    setNextDues({
      AGAIN: scheduling[Rating.Again].card.due,
      HARD:  scheduling[Rating.Hard].card.due,
      GOOD:  scheduling[Rating.Good].card.due,
      EASY:  scheduling[Rating.Easy].card.due,
    });
  }, [dueCards]);
  
  // No due cards
  if (dueCards.length === 0) {
    const nextDue =
      nextUpcoming ? new Date(nextUpcoming) : undefined;

    return <NoDueCards nextDue={nextDue} />;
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
        <span className="text-xl">{activeCard.deck.title}</span>
      </div>
      <div className="w-full max-w-sm px-3">
        <Flashcard card={activeCard} onReview={handleReview} nextDues={nextDues} />
      </div>
    </div>
  );
}
