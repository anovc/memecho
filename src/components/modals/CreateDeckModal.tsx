// src/components/CreateDeckModal.tsx

"use client";

import { useState } from "react";
import CreateDeckForm from "@/components/CreateDeckForm";

export default function CreateDeckModal() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Trigger button */}
      <button
        className="btn btn-primary"
        onClick={() => setIsOpen(true)}
      >
        + New Deck
      </button>
      {/* DaisyUI modal toggle */}
      <input
        type="checkbox"
        id="create-deck-modal"
        className="modal-toggle"
        checked={isOpen}
        onChange={() => setIsOpen(!isOpen)}
      />
      <div className="modal modal-bottom sm:modal-middle">
        <div className="modal-box w-full max-w-lg relative">
          {/* Close button */}
          <button
            className="btn btn-sm btn-circle absolute right-2 top-2"
            onClick={() => setIsOpen(false)}
          >
            ✕
          </button>
          
          <CreateDeckForm />
        </div>
      </div>
    </>
  );
}
