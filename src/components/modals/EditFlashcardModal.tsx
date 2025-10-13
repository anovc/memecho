//src\components\modals\EditFlashcardModal.tsx
"use client";

import { useRef, useEffect } from "react";
import EditFlashcardForm from "../EditFlashcardForm";
import { EditableCard } from "@/types/types";

export default function EditFlashcardModal({
  card,
  isOpen,
  onClose,
  onSuccess,
}: {
  card: EditableCard;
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
    <dialog ref={modalRef} id="editCardModal" className="modal">
      <div className="modal-box p-6 w-full bg-transparent shadow-none rounded-none">
        {isOpen && (
          <EditFlashcardForm
            cardId={card.id}
            initialValues={{ front: card.front, back: card.back }}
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
