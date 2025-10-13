//src\components\NoDueCards.tsx
import EmptyState from "../EmptyState";
import { dateTimeFormatter } from "@/app/utils/dateFormat";

function safeFormatDate(d?: Date | string | null) {
  if (!d) return null;
  const date = typeof d === "string" ? new Date(d) : d;
  return isNaN(date.getTime()) ? null : dateTimeFormatter.format(date);
}

export default function NoDueCards({
  deckId,
  nextDue,
  onCreate,
}: {
  deckId?: string;
  nextDue?: Date;
  onCreate?: () => void;
}) {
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

  const dueStr = safeFormatDate(nextDue);

  return onCreate ? (
    <EmptyState
      icon={icon}
      title="No cards due!"
      description={nextDue ? `Next review: ${dueStr}` : "Come back later."}
      primaryCta={{
        onClick: onCreate,
        label: "Add more cards",
      }}
      secondaryCta={
        deckId
          ? {
              href: `/decks/${deckId}/edit`,
              label: "Browse all cards",
            }
          : {
              href: `/`,
              label: "Browse all decks",
            }
      }
    />
  ) : (
    <EmptyState
      icon={icon}
      title="No cards due!"
      description={nextDue ? `Next review: ${dueStr}` : "Come back later."}
      secondaryCta={
        deckId
          ? {
              href: `/decks/${deckId}/edit`,
              label: "Browse all cards",
            }
          : {
              href: `/`,
              label: "Browse all decks",
            }
      }
    />
  );
}
