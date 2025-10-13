// src/components/Dashboard.tsx
"use client";
import { useRef } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import Link from "next/link";
import CreateDeckForm from "@/components/CreateDeckForm";
import EmptyState from "../EmptyState";
import { DeckForDashboard } from "@/types/types";
import { StudyGlanceCard } from "./StudyGlanceCard";
import { DeckTable } from "./DeckTable";
import { RecentGrid } from "./RecentGrid";

export default function Dashboard({
  owned,
  saved,
  recent,
  totalDueCards,
  totalNewCards,
}: // topics
{
  owned: DeckForDashboard[];
  saved: DeckForDashboard[];
  recent: DeckForDashboard[];
  totalDueCards: number;
  totalNewCards: number;
  // topics: UnifiedCard[];
}) {
  const deckModalRef = useRef<HTMLDialogElement>(null);
  // const topicModalRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLElement>(null);
  const router = useRouter();

  function openModal(ref: React.RefObject<HTMLDialogElement | null>) {
    triggerRef.current = document.activeElement as HTMLElement | null;
    ref.current?.showModal();
  }

  function closeModal(ref: React.RefObject<HTMLDialogElement | null>) {
    ref.current?.close();
    triggerRef.current?.focus();
  }

  function handleCreated(ref: React.RefObject<HTMLDialogElement | null>) {
    ref.current?.close();
    router.refresh();
    triggerRef.current?.focus();
  }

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

  const hasStudy = totalNewCards + totalDueCards > 0;
  
  return (
    <div className="container mx-auto py-8">
     
      {hasStudy && (
        <div className="mb-8">
          <StudyGlanceCard newCount={totalNewCards} dueCount={totalDueCards} />
        </div>
      ) }
      
       {/* YOUR DECKS */}
        {owned.length === 0 ? (
        <EmptyState
          variant="hero"
          icon={icon}
          title="Create your first deck"
          description="Start building your knowledge now."
          primaryCta={{ onClick: () => openModal(deckModalRef), label: "Create deck" }}
          secondaryCta={{ href: "/explore", label: "Explore decks", variant: "ghost" }}
        />
      ) : (<div className="card bg-base-100 shadow-lg mt-8 overflow-visible">
            <div className="card-body overflow-visible">
              <div className="flex items-center justify-between mb-6 gap-4">
                <h2 className="text-xl font-semibold">Your Decks</h2>
                <div className="flex gap-3">
                  <button
                    onClick={() => openModal(deckModalRef)}
                    className="btn btn-primary btn-outline btn-sm"
                  >
                    <Plus size={16} />
                    New Deck
                  </button>
                </div>
              </div>
              <DeckTable decks={owned} />
            </div>
          </div>)}
        

      {/* SAVED DECKS */}
      <div className="card bg-base-100 shadow-lg mt-8 overflow-visible">
        <div className="card-body overflow-visible">
          <div className="flex items-center justify-between mb-6 gap-4">
            <h2 className="text-xl font-semibold">Saved Decks</h2>
            <div className="flex gap-3">
              {/* optional: a link to Explore */}
              <Link href="/explore" className="btn btn-outline btn-sm">
                Explore decks
              </Link>
            </div>
          </div>

          {saved.length === 0 ? (
            <div className="text-sm opacity-75">
              No saved decks yet. Explore and bookmark your favorites.
            </div>
          ) : (
            <DeckTable decks={saved} showUnsave />
          )}
        </div>
      </div>

      {/* RECENTLY STUDIED DECKS*/}
      <div className="mt-8 overflow-visible">
        <div className="flex items-center justify-between mb-6 gap-4">
          <h2 className="text-xl font-semibold">Recently Studied Decks</h2>
          <div className="flex gap-3" />
        </div>

        {recent.length === 0 ? (
          <div className="text-sm opacity-75">
            You haven’t studied any decks recently.
          </div>
        ) : (
          <RecentGrid decks={recent.slice(0, 8)} />
        )}
      </div>

      {/* TOPICS */}
      {/* <div className="mt-8 overflow-visible">
        <div className="flex items-center justify-between mb-6 gap-4">
          <h2 className="text-xl font-semibold">Your Topics</h2>
          <div className="flex gap-3">
              <button
                onClick={() => openModal(topicModalRef)}
                className="btn btn-primary btn-outline btn-sm"
              >
                <Plus size={16} />
                New Topic
              </button>
            </div>
        </div>

        {topics.length === 0 ? (
          <div className="text-sm opacity-75">
            You haven’t created any topics.
          </div>
        ) : (
          <UnifiedCardsGrid cards={topics}/>
        )}
      </div> */}

      {/* New Deck Modal */}
      <dialog ref={deckModalRef} id="newDeckModal" className="modal">
        <div className="modal-box p-6 max-w-none w-full bg-transparent shadow-none rounded-none">
          <CreateDeckForm
            onClose={() => closeModal(deckModalRef)}
            onSuccess={() => handleCreated(deckModalRef)}
          />
        </div>
        <form method="dialog" className="modal-backdrop">
          <button>close</button>
        </form>
      </dialog>

      {/* New Topic Modal */}
      {/* <dialog ref={topicModalRef} id="newTopicModal" className="modal">
        <div className="modal-box p-6 max-w-none w-full bg-transparent shadow-none rounded-none">
          <CreateTopicForm
            onClose={() => closeModal(topicModalRef)}
            onSuccess={() => handleCreated(topicModalRef)}
          />
        </div>
        <form method="dialog" className="modal-backdrop">
          <button>close</button>
        </form>
      </dialog> */}
    </div>
  );
}
