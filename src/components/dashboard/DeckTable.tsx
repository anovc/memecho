//src\components\dashboard\DeckTable.tsx
"use client";

import Link from "next/link";
import { useState, useMemo } from "react";
import { DeckForDashboard } from "@/types/types";
import { toast } from "react-hot-toast";
import { useRouter } from "next/navigation";
import { BookOpen, MoreVertical, BookmarkMinus } from "lucide-react";

type SortCol = "title" | "due" | "total" | "new";
type SortDir = "asc" | "desc";

export function DeckTable({
  decks,
  showUnsave = false,
}: {
  decks: DeckForDashboard[];
  showUnsave?: boolean;
}) {
  const [sort, setSort] = useState<{ col: SortCol; dir: SortDir }>({
    col: "due",
    dir: "desc",
  });

  const sortedDecks = useMemo(() => {
    const factor = sort.dir === "asc" ? 1 : -1;
    return [...decks].sort((a, b) => {
      if (sort.col === "title") return factor * a.title.localeCompare(b.title);
      if (sort.col === "total") return factor * (a.totalAmount - b.totalAmount);
      if (sort.col === "new") return factor * (a.newAmount - b.newAmount);
      return factor * (a.dueAmount - b.dueAmount);
    });
  }, [decks, sort]);

  const handleSort = (col: SortCol) =>
    setSort((prev) =>
      prev.col === col
        ? { ...prev, dir: prev.dir === "asc" ? "desc" : "asc" }
        : { col, dir: "asc" }
    );

  return (
    <>
      {/* Desktop Table */}
      <div className="hidden md:block overflow-visible">
        <table className="table w-full">
          <thead>
            <tr>
              <Th
                label="Deck Title"
                active={sort.col === "title"}
                dir={sort.dir}
                onClick={() => handleSort("title")}
              />
              <Th
                label="Cards"
                center
                active={sort.col === "total"}
                dir={sort.dir}
                onClick={() => handleSort("total")}
              />
              <Th
                label="New"
                center
                active={sort.col === "new"}
                dir={sort.dir}
                onClick={() => handleSort("new")}
              />
              <Th
                label="Due"
                center
                active={sort.col === "due"}
                dir={sort.dir}
                onClick={() => handleSort("due")}
              />
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortedDecks.map((deck) => (
              <tr key={deck.id} className="relative">
                <td className="font-medium">{deck.title}</td>
                <td className="text-center">{deck.totalAmount}</td>
                <td className="text-center">{deck.newAmount ?? 0}</td>
                <td className="text-center">{deck.dueAmount}</td>
                <td className="text-right">
                  <div className="flex justify-end gap-2">
                    <Link
                      href={`/decks/${deck.id}/study`}
                      className="btn btn-outline btn-sm"
                    >
                      <BookOpen size={16} className="mr-1" />
                      Study
                    </Link>
                    {showUnsave ? (
                      <UnsaveButton deckId={deck.id} />
                    ) : (
                      <DeckActionsMenu deckId={deck.id} />
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-4">
        {sortedDecks.map((deck) => (
          <div
            key={deck.id}
            className="card bg-base-200 shadow overflow-visible"
          >
            <div className="card-body overflow-visible">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold">{deck.title}</h3>
                  <p>{deck.dueAmount} cards due</p>
                </div>
                {showUnsave ? (
                  <UnsaveButton deckId={deck.id} />
                ) : (
                  <DeckActionsMenu deckId={deck.id} />
                )}
              </div>
              <Link
                href={`/decks/${deck.id}/study`}
                className="btn btn-outline btn-block btn-sm mt-4"
              >
                <BookOpen size={16} className="mr-1" />
                Study Deck
              </Link>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function Th({
  label,
  active,
  dir,
  center,
  onClick,
}: {
  label: string;
  active: boolean;
  dir: SortDir;
  center?: boolean;
  onClick: () => void;
}) {
  return (
    <th
      onClick={onClick}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onClick()}
      tabIndex={0}
      className={`cursor-pointer select-none ${center ? "text-center" : ""}`}
      aria-sort={active ? (dir === "asc" ? "ascending" : "descending") : "none"}
    >
      <span className="inline-flex items-center gap-1">
        {label}
        <SortTriangle active={active} dir={dir} />
      </span>
    </th>
  );
}

function SortTriangle({
  active,
  dir,
}: {
  active: boolean;
  dir: "asc" | "desc";
}) {
  return (
    <span
      className={`
        ml-1 text-[10px] leading-none transition-all duration-150
        ${active ? "opacity-100" : "opacity-0"}
        ${dir === "desc" ? "rotate-180" : ""}
      `}
    >
      ▲
    </span>
  );
}

function DeckActionsMenu({ deckId }: { deckId: string }) {
  const router = useRouter();
  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this deck?")) return;
    const res = await fetch(`/api/decks/${deckId}`, { method: "DELETE" });
    if (res.ok) {
      router.refresh();
      toast.success("Deck was deleted");
    } else {
      const { message } = await res.json();
      toast.error(message || "Something went wrong");
    }
  }
  return (
    <div className="relative dropdown dropdown-end">
      <div tabIndex={0} className="btn btn-ghost btn-square btn-sm">
        <MoreVertical size={18} />
      </div>
      <ul
        tabIndex={0}
        className="dropdown-content menu p-2 shadow bg-base-100 rounded-box w-52 absolute bottom-full mb-2 z-50 right-0"
      >
        <li>
          <Link href={`/decks/${deckId}/edit`}>Edit Deck</Link>
        </li>
        <li>
          <button onClick={handleDelete} className="text-error">
            Delete Deck
          </button>
        </li>
      </ul>
    </div>
  );
}

function UnsaveButton({ deckId }: { deckId: string }) {
  const router = useRouter();
  async function unsave() {
    const res = await fetch(`/api/decks/${deckId}/save`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Removed from saved");
      router.refresh();
    } else {
      const { message } = await res.json();
      toast.error(message || "Could not remove");
    }
  }
  return (
    <button onClick={unsave} className={`btn btn-outline btn-sm`}>
      <BookmarkMinus size={16} className="mr-1" />
      Unsave
    </button>
  );
}
