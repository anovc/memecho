//src\app\decks\[deckId]\edit\FlashcardList.tsx
"use client";

import type { Deck } from "@prisma/client";
import { toast } from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import CreateFlashcardModal from "@/components/modals/CreateFlashcardModal";
import EditFlashcardModal from "@/components/modals/EditFlashcardModal";
import { EditableCard } from "@/types/types";

export default function FlashcardList({
  deck,
  flashcards,
}: {
  deck: Deck;
  flashcards: EditableCard[];
}) {
  const [editingCard, setEditingCard] = useState<EditableCard | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const triggerCreateRef = useRef<HTMLElement | null>(null);
  const triggerEditRef = useRef<HTMLElement | null>(null);
  const router = useRouter();

  function openCreateModal() {
    triggerCreateRef.current = document.activeElement as HTMLElement | null;
    setCreateModalOpen(true);
  }

  function closeCreateModal() {
    setCreateModalOpen(false);
    triggerCreateRef.current?.focus();
  }
  
  function handleCreated() {
    setCreateModalOpen(false);
    router.refresh();
    triggerCreateRef.current?.focus();
  }

  function openEditCardModal(card: EditableCard) {
    triggerEditRef.current = document.activeElement as HTMLElement | null;
    setEditingCard(card);
  }

  function closeEditCardModal() {
    setEditingCard(null);
    triggerEditRef.current?.focus();
  }

  function handleUpdated() {
    setEditingCard(null);
    router.refresh();
    toast.success("Flashcard updated!");
  }

  async function handleCardDelete(cardId: string) {
    if (!confirm("Are you sure you want to delete this card?")) return;

    const res = await fetch(`/api/cards/${cardId}`, {
      method: "DELETE",
    });

    if (res.ok) {
      router.refresh();
      toast.success("Flashcard was deleted.");
    } else {
      const { message } = await res.json();
      toast.error(message || "Something went wrong");
    }
  }

  return (
    <>
      {/* Header Section */}
      <div className="mb-6 flex justify-between">
        <h1 className="text-2xl font-bold text-base-content mb-2">
          Manage {deck.title}&apos;s flashcards
        </h1>
        {/* Add Card Button */}

        {flashcards.length > 0 && (
          <button
            onClick={openCreateModal}
            className="btn btn-primary btn-outline"
          >
            <svg
              className="w-4 h-4 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Add Card
          </button>
        )}
      </div>

      {/* Empty State */}
      {flashcards.length === 0 ? (
        <div className="text-center py-12">
          <div className="max-w-md mx-auto">
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-lg font-semibold mb-2">No flashcards yet</h3>
            <p className="text-base-content/60 mb-4">
              Start building your deck by adding some flashcards.
            </p>
            <button
              onClick={openCreateModal}
              className="btn btn-primary"
            >
              Add First Card
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden lg:block">
            <div className="overflow-x-auto bg-base-100 rounded-lg shadow-sm border border-base-200">
              <table className="table table-zebra w-full">
                <thead className="bg-base-200">
                  <tr>
                    <th className="font-semibold text-base-content">
                      Card&apos;s Front
                    </th>
                    <th className="font-semibold text-base-content">
                      Due Date
                    </th>
                    <th className="font-semibold text-base-content text-center">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {flashcards.map((card) => (
                    <tr key={card.id} className="hover">
                      <td className="max-w-xs truncate" title={card.front}>
                        {card.front}
                      </td>
                      <td className="text-sm">
                        {card.nextDue ? (
                          <span className="badge badge-outline badge-sm">
                            {new Date(card.nextDue).toLocaleDateString()}
                          </span>
                        ) : (
                          <span className="text-base-content/50">
                            Not scheduled
                          </span>
                        )}
                      </td>
                      <td>
                        <div className="flex gap-2 justify-center">
                          <button
                            onClick={() => openEditCardModal(card)}
                            className="btn btn-outline btn-primary btn-sm"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleCardDelete(card.id)}
                            className="btn btn-outline btn-error btn-sm"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="lg:hidden space-y-3">
            {flashcards.map((card) => (
              <div
                key={card.id}
                className="card bg-base-100 shadow-sm border border-base-200"
              >
                <div className="card-body p-4">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="card-title text-base line-clamp-2">
                      {card.front}
                    </h3>
                    {card.nextDue && (
                      <span className="badge badge-outline badge-sm shrink-0 ml-2">
                        {new Date(card.nextDue).toLocaleDateString()}
                      </span>
                    )}
                  </div>

                  <div className="flex gap-2 justify-end">
                    <button
                      onClick={() => openEditCardModal(card)}
                      className="btn btn-outline btn-primary btn-sm flex-1"
                    >
                      <svg
                        className="w-4 h-4 mr-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                        />
                      </svg>
                      Edit
                    </button>
                    <button
                      onClick={() => handleCardDelete(card.id)}
                      className="btn btn-outline btn-error btn-sm flex-1"
                    >
                      <svg
                        className="w-4 h-4 mr-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
      
      { editingCard && <EditFlashcardModal 
        card={editingCard}
        isOpen={Boolean(editingCard)}
        onClose={closeEditCardModal}
        onSuccess={handleUpdated}
        
      />}
      
      <CreateFlashcardModal 
        deck={deck}
        isOpen={createModalOpen}
        onClose={closeCreateModal}
        onSuccess={handleCreated}
      />
    </>
  );
}
