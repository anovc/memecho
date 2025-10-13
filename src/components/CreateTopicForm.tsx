//src\components\CreateTopicForm2.tsx
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createTopicSchema, createTopicInput } from "@/lib/zod-schemas/topic";
import { toast } from "react-hot-toast";
import { useRouter } from "next/navigation";

export default function CreateTopicForm({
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
  } = useForm<createTopicInput>({ resolver: zodResolver(createTopicSchema) });

  async function onSubmit(data: createTopicInput) {
    try {
      const response = await fetch("/api/topics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: data.title.trim(),
          description: data.description?.trim(),
        }),
      });

      const result = await response.json();

      if (result.success) {
        toast.success("Topic created!");
        reset();
        onSuccess?.();
        router.push(`/topics/${result.data.id}`);
      } else {
        if ("errors" in result) {
          for (const [field, messages] of Object.entries(result.errors)) {
            setError(field as keyof createTopicInput, {
              type: "server",
              message: Array.isArray(messages)
                ? messages.join(", ")
                : String(messages),
            });
          }
        } else {
          toast.error(result.message || "Failed to create topic");
        }
      }
    } catch (e) {
      console.error(e);
      toast.error("Couldn't create the topic. Please, try again.");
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
        
        <h2 className="text-xl font-bold">Create new topic</h2>

        <label className="label">Title</label>
        <input
          {...register("title", {
            required: true,
            minLength: { value: 3, message: "Min length is 3" },
          })}
          type="text"
          className="input"
          name="title"
          placeholder="Enter topic..."
          required
          disabled={isSubmitting}
        />
        {errors.title && (
          <p className="text-error text-sm mt-1">{errors.title.message}</p>
        )}

        <label className="label">Description (optional)</label>
        <input
          {...register("description")}
          type="text"
          name="description"
          className="input"
          placeholder="Enter topic's description..."
          disabled={isSubmitting}
        />
        {errors.description && (
          <p className="text-error text-sm mt-1">
            {errors.description.message}
          </p>
        )}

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
            "Create topic"
          )}
        </button>
      </fieldset>
    </form>
  );
}
