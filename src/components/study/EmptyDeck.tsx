//src\components\EmptyDeck.tsx
import EmptyState from "../EmptyState";
import { DeckWithCards } from "@/types/types";

export default function EmptyDeck({ deck, onCreate }: { deck: DeckWithCards, onCreate: () => void }) {
  const icon = (
    <svg
      className="w-8 h-8 text-base-content opacity-60"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
      />
    </svg>
  );

  return (
    <EmptyState
      icon={icon}
      title={`${deck.title} is empty`}
      description="Start building your knowledge by adding your first flashcard."
      primaryCta={{
        label: "Add your first card",
        onClick: onCreate
      }}
    />
  );
}
