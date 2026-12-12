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
      className="card flex items-center gap-2 p-3"
    >
      <input type="hidden" name="postId" value={postId} />
      <input
        name="body"
        maxLength={280}
        required
        placeholder="Write a comment"
        className="input border-transparent bg-zinc-100 focus:bg-white"
      />
      <button type="submit" className="btn-primary shrink-0">
        Reply
      </button>
    </form>
  );
}