"use client";

import { useState } from "react";
import { createPost, requestImageUpload } from "@/app/actions";

const MAX_BYTES = 5 * 1024 * 1024;

export function CreatePost() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setError(null);
    setPending(true);

    try {
      const content = (form.elements.namedItem("content") as HTMLTextAreaElement).value;
      const file = (form.elements.namedItem("image") as HTMLInputElement).files?.[0];

      const data = new FormData();
      data.set("content", content);

      if (file) {
        if (file.size > MAX_BYTES) throw new Error("Image must be 5 MB or less");

        const { signedUrl, publicUrl } = await requestImageUpload(file.type);
        const res = await fetch(signedUrl, {
          method: "PUT",
          headers: { "Content-Type": file.type },
          body: file,
        });
        if (!res.ok) throw new Error("Image upload failed");

        data.set("imageUrl", publicUrl);
      }

      await createPost(data);
      form.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 rounded border p-4">
      <textarea
        name="content"
        maxLength={500}
        placeholder="What's happening?"
        className="w-full rounded border p-2"
        rows={3}
      />
      <input
        type="file"
        name="image"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="text-sm"
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="self-end rounded bg-black px-4 py-2 text-white disabled:opacity-50"
      >
        {pending ? "Posting..." : "Post"}
      </button>
    </form>
  );
}