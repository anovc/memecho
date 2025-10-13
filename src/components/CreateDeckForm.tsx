//src\components\CreateDeckForm.tsx
"use client";

import { useForm } from "react-hook-form";
import { createDeckInput, createDeckSchema } from "@/lib/zod-schemas/deck";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-hot-toast";
import { useRouter } from "next/navigation";

export default function CreateDeckForm({
  onClose,
  onSuccess,
}: {
  onClose?: () => void;
  onSuccess?: () => void;
}) {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<createDeckInput>({ resolver: zodResolver(createDeckSchema) });

  async function onSubmit(data: createDeckInput) {
    try {
      const response = await fetch("/api/decks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: data.title.trim(),
          description: data.description?.trim(),
        }),
      });

      const result = await response.json();

      if (result.success) {
        toast.success("Deck created!");
        reset();
        onSuccess?.();
        router.push(`/decks/${result.data.id}/study`);
      } else {
        if ("errors" in result) {
          for (const [field, messages] of Object.entries(result.errors)) {
            setError(field as keyof createDeckInput, {
              type: "server",
              message: Array.isArray(messages)
                ? messages.join(", ")
                : String(messages),
            });
          }
        } else {
          toast.error(result.message || "Failed to create deck");
        }
      }
    } catch (e) {
      console.error(e);
      toast.error("Couldn't create the deck. Please, try again.");
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex justify-center mt-5"
    >
      <fieldset className="fieldset relative bg-base-100 border-base-300 rounded-box w-xs border p-4">
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2"
        >
          ✕
        </button>

        <h2 className="text-xl font-bold">Create Deck</h2>
        <label className="label" htmlFor="title">
          Title
        </label>
        <input
          className="input"
          {...register("title", {
            required: true,
            minLength: { value: 3, message: "Min length is 3" },
          })}
          type="text"
          name="title"
          id="title"
          required
          disabled={isSubmitting}
        />
        {errors.title && (
          <p className="text-sm text-error mt-1">{errors.title.message}</p>
        )}

        <label htmlFor="description">Description (optional)</label>
        <input
          className="input"
          {...register("description", {
            maxLength: { value: 500, message: "Can't exceed 500 characters" },
          })}
          type="text"
          name="description"
          id="description"
          disabled={isSubmitting}
        />
        {errors.description && (
          <p className="text-sm text-error mt-1">
            {errors.description.message}
          </p>
        )}
        <div className="alert text-xs my-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            className="stroke-current shrink-0 w-5 h-5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            ></path>
          </svg>
          <span>All decks are public for now. Private decks coming soon!</span>
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <div className="flex gap-1">
              <div className="loading loading-spinner loading-sm"></div>
              <span>Creating...</span>
            </div>
          ) : (
            "Create deck"
          )}
        </button>
      </fieldset>
    </form>
  );
}
