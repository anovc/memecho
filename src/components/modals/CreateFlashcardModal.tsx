//src\components\modals\CreateFlashcardModal.tsx
"use client";

import type { Deck } from "@prisma/client";
import { useRef, useEffect } from "react";
import CreateFlashcardForm from "../CreateFlashcardForm";

export default function CreateFlashcardModal({
  deck,
  isOpen,
  onClose,
  onSuccess,
}: {
  deck: Deck;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const modalRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const el = modalRef.current;
    if (!el) return;

    if (isOpen) {
      if (!el.open) {
        if (typeof el.showModal === "function") el.showModal();
        else el.setAttribute("open", "true"); // non-modal fallback
      }
    } else {
      if (el.open) el.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const el = modalRef.current;
    if (!el) return;

    const handleClose = () => onClose();
    el.addEventListener("close", handleClose);
    return () => el.removeEventListener("close", handleClose);
  }, [onClose]);
  
  
  return (
    <dialog ref={modalRef} id="newCardModal" className="modal">
      <div className="modal-box p-6 w-full bg-transparent shadow-none rounded-none">
        {isOpen && (
          <CreateFlashcardForm
            deckId={deck.id}
            onClose={onClose}
            onSuccess={onSuccess}
          />
        )}
      </div>
      <form method="dialog" className="modal-backdrop">
        <button>close</button>
      </form>
    </dialog>
  );
}
