"use client";

import { useState, useLayoutEffect } from "react";
import { Response as ReviewResponse } from "@prisma/client";
import FlashcardReviewButtons from "../FlashcardReviewButtons";
import { DueCard } from "@/types/types";

export default function Flashcard({ card, onReview, nextDues }: { card: DueCard, onReview: (cardId: string, response: ReviewResponse) => void, nextDues: Record<ReviewResponse, Date> | null}) {
  const [isFlipped, setIsFlipped] = useState(false);

  useLayoutEffect(() => {
    setIsFlipped(false);
  }, [card]);

  // Dynamic text sizing based on content length
  const getTextSizeClass = (text: string, isFront: boolean = true) => {
    const length = text.length;
    
    if (length < 30) {
      // Short text - keep it large and bold
      return isFront 
        ? "text-2xl sm:text-3xl font-bold" 
        : "text-xl sm:text-2xl font-semibold";
    } else if (length < 100) {
      // Medium text - reduce size a bit
      return isFront 
        ? "text-xl sm:text-2xl font-bold" 
        : "text-lg sm:text-xl font-medium";
    } else if (length < 200) {
      // Longer text - smaller but still readable
      return isFront 
        ? "text-lg sm:text-xl font-semibold" 
        : "text-base sm:text-lg font-normal";
    } else {
      // Very long text - compact but readable
      return isFront 
        ? "text-base sm:text-lg font-medium" 
        : "text-sm sm:text-base font-normal";
    }
  };

  console.log("card: ", card);

  return (
    <>
      <div>
        <div
          className="flex flex-col bg-base-100 min-h-48 max-h-96 rounded-xl shadow-sm cursor-pointer overflow-hidden"
          onClick={() => setIsFlipped(!isFlipped)}
        >
          {/* Content area - takes up remaining space and centers content */}
          <div className="flex-1 flex justify-center items-center p-6 sm:p-8 overflow-y-auto">
            <div
              className={`${getTextSizeClass(card.front, true)} text-primary text-center leading-relaxed ${
                isFlipped ? "hidden" : ""
              }`}
            >
              {card.front}
            </div>
            <div
              className={`${getTextSizeClass(card.back, false)} text-center leading-relaxed ${!isFlipped ? "hidden" : ""}`}
            >
              {card.back}
            </div>
          </div>
        </div>
      </div>
      <FlashcardReviewButtons
        cardId={card.id}
        isFlipped={isFlipped}
        toggleFlip={() => setIsFlipped((f) => !f)}
        onReview={onReview}
        nextDues={nextDues}
        // disabled={disabled}
      />
    </>
  );
}