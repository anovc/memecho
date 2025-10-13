//src\components\EditFlashcardForm.tsx
"use client";

import { useForm } from "react-hook-form";
import { useState, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createFlashcardSchema,
  createFlashcardSchemaInput,
} from "@/lib/zod-schemas/flashcard";
import { toast } from "react-hot-toast";

export default function EditFlashcardForm({
  cardId,
  initialValues,
  onSuccess,
  onClose,
}: {
  cardId: string;
  initialValues: { front: string; back: string };
  onSuccess: () => void;
  onClose: () => void;
}) {
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<createFlashcardSchemaInput>({
    resolver: zodResolver(createFlashcardSchema),
    defaultValues: initialValues,
  });

  useEffect(() => {
    reset(initialValues);
  }, [initialValues, reset]);

  async function onSubmit(data: createFlashcardSchemaInput) {
    try {
      setSubmitting(true);
      const response = await fetch(`/api/cards/${cardId}`, {
        method: "PATCH",
        headers: { "Content-type": "application/json" },
        body: JSON.stringify({ front: data.front, back: data.back }),
      });

      const result = await response.json();
      console.log(JSON.stringify(result));

      if (response.ok && result.success) {
        onSuccess();
        return;
      } else {
        if (result.errors) {
          Object.entries(result.errors).forEach(([field, message]) => {
            setError(field as keyof createFlashcardSchemaInput, {
              type: "server",
              message: message as string,
            });
          });
        }

        toast.error(result.message || "Something went wrong.");
      }
    } catch (error) {
      console.error("Submission error:", error);
      toast.error("An unexpected error occurred. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex justify-center mt-5"
    >
      <fieldset className="fieldset bg-base-100 border-base-300 rounded-box w-xs border p-4">
        <h2 className="text-xl font-bold">Update Flashcard</h2>

        <label htmlFor="front">Front</label>
        <textarea
          {...register("front", {
            required: true,
            minLength: { value: 1, message: "Must be at least 1 character" },
          })}
          className="textarea"
          id="front"
          placeholder="Front side..."
          required
        />

        <label htmlFor="back">Back</label>
        <textarea
          {...register("back", {
            required: true,
            minLength: { value: 1, message: "Must be at least 1 character" },
          })}
          className="textarea"
          id="back"
          placeholder="Back side..."
          required
        />

        <div className="flex flex-col gap-2">
          <button
            className="btn btn-primary"
            type="submit"
            disabled={submitting}
          >
            {submitting ? "Updating..." : "Update Flashcard"}
          </button>
          <form method="dialog">
            <button
              className="btn btn-ghost w-full"
              type="submit"
              onClick={onClose}
            >
              Cancel
            </button>
          </form>
        </div>

        {Object.entries(errors).map(([field, err]) => (
          <p key={field} className="text-sm text-red-500">
            {err?.message}
          </p>
        ))}
      </fieldset>
    </form>
  );
}
