"use client";

import { useRef } from "react";
import { addComment } from "@/app/actions";

export function CommentForm({ postId }: { postId: string }) {
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form
      ref={formRef}
      action={async (formData) => {
        await addComment(formData);
        formRef.current?.reset();
      }}
      className="flex gap-2"
    >
      <input type="hidden" name="postId" value={postId} />
      <input
        name="body"
        maxLength={280}
        required
        placeholder="Write a comment"
        className="flex-1 rounded border p-2"
      />
      <button type="submit" className="rounded bg-black px-4 py-2 text-white">
        Reply
      </button>
    </form>
  );
}