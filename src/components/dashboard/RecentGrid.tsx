//src\components\dashboard\RecentGrid.tsx
import { DeckForDashboard } from "@/types/types";
import Link from "next/link";

export function RecentGrid({ decks }: { decks: DeckForDashboard[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {decks.map((d) => (
        <Link key={d.id} href={`/decks/${d.id}/study`}>
          <div className="card bg-base-100 shadow-md hover:shadow-lg transition-shadow duration-200 cursor-pointer h-32">
            <div className="card-body p-4 flex flex-col justify-between">
              <h3 className="font-bold line-clamp-2">{d.title}</h3>
              <div className="flex items-center justify-between text-sm opacity-80">
                <span>{d.totalAmount} cards</span>
                <span>{d.dueAmount} due</span>
              </div>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
