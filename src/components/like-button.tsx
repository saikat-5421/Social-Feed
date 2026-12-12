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
        className={`text-sm ${state.liked ? "font-semibold text-red-600" : "text-gray-600"}`}
      >
        {state.liked ? "♥" : "♡"} {state.count}
      </button>
    </form>
  );
}