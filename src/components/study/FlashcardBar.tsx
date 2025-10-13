//src/components/FlashcardBar.tsx

export default function FlashcardBar({ cardNum, cardsAmount, nextCard, previousCard } : { cardNum: number, cardsAmount: number, nextCard: () => void, previousCard: () => void}) {
  console.log("cardNum: ", cardNum);
  console.log("cardsAmount: ", cardsAmount);

  return (
    <div className="flex w-full justify-between items-center mt-2">
      <button
        className={`btn btn-xs btn-ghost py-5 ${
          cardNum === 0
            ? "btn-disabled disabled:opacity-50 disabled:cursor-not-allowed"
            : ""
        }`}
        disabled={cardNum === 0}
        onClick={previousCard}
      >
        {" "}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="size-6"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M6.75 15.75 3 12m0 0 3.75-3.75M3 12h18"
          />
        </svg>
      </button>
      <span className="text-base">
        {cardNum + 1} / {cardsAmount}
      </span>
      <button
        className={`btn btn-xs btn-ghost py-5 ${
          cardNum === cardsAmount - 1
            ? "btn-disabled disabled:opacity-50 disabled:cursor-not-allowed"
            : ""
        }`}
        disabled={cardNum === cardsAmount - 1}
        onClick={nextCard}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="size-6"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M17.25 8.25 21 12m0 0-3.75 3.75M21 12H3"
          />
        </svg>
      </button>
    </div>
  );
}