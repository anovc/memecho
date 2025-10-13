// src/components/UnifiedCardsGrid.tsx
"use client";

import { useMemo } from "react";
import Link from "next/link";
import { BookmarkIcon } from "lucide-react";
import { useState } from "react";
import { UnifiedCard } from "@/types/types";
import toast from "react-hot-toast";

export default function UnifiedCardsGrid({
  cards,
  initialSavedDeckIds = [],
  isLoggedIn,
}: {
  cards: UnifiedCard[];
  initialSavedDeckIds?: string[];
  isLoggedIn?: boolean;
}) {
  const initiallySaved = useMemo(
    () => new Set(initialSavedDeckIds),
    [initialSavedDeckIds]
  );

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mt-5">
      {cards.map((card) => (
        <CardItem
          key={`${card.type}:${card.id}`}
          card={card}
          initiallyBookmarked={
            card.type === "deck" ? initiallySaved.has(card.id) : false
          }
          isLoggedIn={!!isLoggedIn}
        />
      ))}
    </div>
  );
}

function CardItem({
  card,
  initiallyBookmarked,
  isLoggedIn,
}: {
  card: UnifiedCard;
  initiallyBookmarked: boolean;
  isLoggedIn: boolean;
}) {
  const [isBookmarked, setIsBookmarked] = useState(initiallyBookmarked);
  const [loading, setLoading] = useState(false);

  const href =
    card.type === "topic" ? `/topics/${card.id}` : `/decks/${card.id}/study`;

  async function handleBookmark(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    if (card.type !== "deck") return;

    if (!isLoggedIn) {
      toast.error("Please sign in to save decks.");
      return;
    }

    try {
      setLoading(true);

      const next = !isBookmarked;
      setIsBookmarked(next);

      const method = next ? "POST" : "DELETE";

      const res = await fetch(`/api/decks/${card.id}/save`, { method });

      if (!res.ok) {
        // rollback optimistic update
        setIsBookmarked(!next);
        if (res.status === 401) {
          toast.error("Please sign in to save decks.");
        } else {
          const body = await res.json();
          toast.error(body?.message || "Could not update bookmark");
        }
        return;
      }

      toast.success(next ? "Saved to your decks" : "Removed from saved");
    } catch (e) {
      setIsBookmarked((prev) => !prev);
      console.error(e);
      toast.error("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Link href={href} className="group">
      <div className="card bg-base-100 shadow-md hover:shadow-xl transition-all duration-200 border border-base-300 h-full flex flex-col">
        {/* Header with title */}
        <div className="card-body p-4 flex-1 flex flex-col">
          <h2 className="card-title text-lg font-bold text-base-content line-clamp-2 mb-2 group-hover:text-primary transition-colors">
            {card.title}
          </h2>

          {/* Description (optional) */}
          {card.description && (
            <p className="text-sm text-base-content/70 line-clamp-2 mb-3 flex-1">
              {card.description}
            </p>
          )}

          {/* Footer section */}
          <div className="mt-auto pt-3 border-t border-base-300 flex items-center justify-between">
            {/* Left: Type badge and stats */}
            <div className="flex flex-col gap-1">
              <span
                className={`badge badge-sm ${
                  card.type === "topic"
                    ? "badge-primary badge-outline"
                    : "badge-secondary badge-outline"
                }`}
              >
                {card.type === "topic" ? "Topic" : "Deck"}
              </span>
              <div className="text-xs text-base-content/60">
                {card.cardCount} {card.cardCount === 1 ? "card" : "cards"}
                {card.type === "topic" && card.deckCount !== undefined && (
                  <>
                    {" "}
                    • {card.deckCount} {card.deckCount === 1 ? "deck" : "decks"}
                  </>
                )}
              </div>
            </div>

            {/* Right: Bookmark button */}
            {card.type === "deck" && (
              <button
                type="button"
                onClick={handleBookmark}
                disabled={loading}
                aria-pressed={isBookmarked}
                aria-label={isBookmarked ? "Unsave deck" : "Save deck"}
                className={`btn btn-ghost btn-sm btn-circle hover:btn-primary ${
                  loading ? "btn-disabled" : ""
                }`}
              >
                <BookmarkIcon
                  className={`w-4 h-4 transition-all ${
                    isBookmarked ? "fill-current" : ""
                  }`}
                />
              </button>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
