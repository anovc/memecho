//src\components\FlashcardReviewButtons.tsx

import { Response as ReviewResponse } from "@prisma/client"
// import { useEffect } from "react";

export default function FlashcardReviewButtons({
  cardId,
  isFlipped,
  toggleFlip,
  onReview,
  nextDues,
  // disabled
}: {
  cardId: string;
  isFlipped: boolean;
  toggleFlip: () => void;
  onReview: (cardId: string, response: ReviewResponse) => void;
  nextDues: Record<ReviewResponse, Date> | null;
  // disabled: boolean
}) {
  console.log('nextDues: ', nextDues)
  
  function formatTimeDifference(futureDate: Date): string {
    const now = new Date();
    const diffMs = futureDate.getTime() - now.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMinutes < 1) return "<1m";
    if (diffMinutes < 60) return `${diffMinutes}m`;
    if (diffHours < 24) return `${diffHours}h`;
    if (diffDays < 30) return `${diffDays}d`;
    if (diffDays < 365) {
      const months = diffDays / 30;
      return `${Math.round(months * 10) / 10}mo`;
    }
    const years = diffDays / 365;
    return `${Math.round(years * 10) / 10}y`;
  };
  
  // Map button label → Prisma `Response` enum value:
  const ratings = [
    { label: "AGAIN", value: ReviewResponse.AGAIN },
    { label: "HARD", value: ReviewResponse.HARD },
    { label: "OK", value: ReviewResponse.GOOD }, // “OK” in UI, but value must be Prisma’s GOOD
    { label: "EASY", value: ReviewResponse.EASY },
  ];

  if (!isFlipped) {
    return (
      <div className="flex p-4 gap-2 justify-center">
        <button className="btn btn-outline btn-sm" onClick={toggleFlip}>
          VIEW ANSWER
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col p-4 gap-3 items-center">
      {/* Review buttons */}
      <div className="flex gap-2 justify-center">
        {ratings.map(({ label, value }) => {
          return (
            <button
              key={value}
              className={`btn btn-outline btn-sm w-16`}
              // disabled={disabled}
              onClick={() => {
                toggleFlip();
                onReview(cardId, value);
              }}
            >
              {label}
            </button>
          );
        })}
      </div>
      
      {/* Time intervals displayed below buttons */}
      <div className="flex gap-2 justify-center">
        {ratings.map(({ value }) => {
          const due = nextDues?.[value];
          const timeStr = due ? formatTimeDifference(due) : "…";

          return (
            <div key={`due-${value}`} className="w-16 text-center">
              <div className="badge badge-outline badge-sm">{timeStr}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
