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
    <form onSubmit={handleSubmit} className="card space-y-3">
      <textarea
        name="content"
        maxLength={500}
        rows={3}
        placeholder="What's happening?"
        className="input resize-none border-transparent bg-transparent px-0 text-base focus:border-transparent focus:bg-transparent focus:ring-0"
      />

      {error && (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</p>
      )}

      <div className="flex items-center justify-between border-t border-zinc-100 pt-3">
        <label className="pill cursor-pointer text-indigo-600 hover:bg-indigo-50">
          📷 Add image
          <input
            type="file"
            name="image"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="sr-only"
          />
        </label>

        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? "Posting..." : "Post"}
        </button>
      </div>
    </form>
  );
}