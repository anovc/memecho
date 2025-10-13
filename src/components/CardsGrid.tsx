//src\components\CardsGrid.tsx
import { Topic, Deck } from "@prisma/client";
import Link from "next/link";

export default function CardsGrid({
  cards,
  hrefPrefix,
}: {
  cards: Topic[] | Deck[];
  hrefPrefix: "topic" | "decks";
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-5">
      {cards.map((card) => (
        <Link key={card.id} href={`/${hrefPrefix}/${card.id}/study`}>
          <div className="card bg-base-100 shadow-md hover:shadow-lg transition-shadow duration-200 cursor-pointer h-48 w-full">
            <div className="card-body flex justify-center items-center p-4">
              <h2 className="card-title text-center text-lg font-bold text-primary line-clamp-3 break-words">
                {card.title}
              </h2>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}

