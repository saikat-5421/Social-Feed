"use client";

import { useOptimistic } from "react";
import { toggleLike } from "@/app/actions";

type Props = {
  postId: string;
  initialLiked: boolean;
  initialCount: number;
};

export function LikeButton({ postId, initialLiked, initialCount }: Props) {
  const [state, setOptimistic] = useOptimistic(
    { liked: initialLiked, count: initialCount },
    (current) => ({
      liked: !current.liked,
      count: current.liked ? current.count - 1 : current.count + 1,
    })
  );

    return (
    <form
      action={async (formData) => {
        setOptimistic(null);
        await toggleLike(formData);
      }}
    >
      <input type="hidden" name="postId" value={postId} />
      <button
        type="submit"
        className={`pill ${
          state.liked
            ? "bg-rose-50 text-rose-600 hover:bg-rose-100"
            : "text-zinc-500 hover:bg-zinc-100"
        }`}
      >
        <span
          className={`text-base transition-transform duration-200 ${
            state.liked ? "scale-125" : "scale-100"
          }`}
        >
          {state.liked ? "♥" : "♡"}
        </span>
        <span className="tabular-nums">{state.count}</span>
      </button>
    </form>
  );
}