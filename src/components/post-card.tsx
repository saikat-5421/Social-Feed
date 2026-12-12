import Link from "next/link";
import { LikeButton } from "@/components/like-button";

type PostWithAuthor = {
  id: string;
  content: string;
  imageUrl: string | null;
  likeCount: number;
  commentCount: number;
  likedByMe: boolean;
  createdAt: Date;
  author: { username: string; name: string | null };
};

export function PostCard({ post }: { post: PostWithAuthor }) {
  const displayName = post.author.name ?? post.author.username;
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <li className="card">
      <div className="flex gap-3">
        <div className="avatar">{initial}</div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <Link
              href={`/u/${post.author.username}`}
              className="font-semibold hover:underline"
            >
              {displayName}
            </Link>
            <span className="text-sm text-zinc-500">@{post.author.username}</span>
            <time className="text-xs text-zinc-400">
              · {post.createdAt.toLocaleString()}
            </time>
          </div>

          <p className="mt-2 whitespace-pre-wrap text-[15px] leading-relaxed text-zinc-800">
            {post.content}
          </p>

          {post.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.imageUrl}
              alt=""
              className="mt-3 max-h-96 w-full rounded-xl border border-zinc-100 object-cover"
            />
          )}

          <div className="mt-4 flex items-center gap-2 border-t border-zinc-100 pt-3">
            <LikeButton
              postId={post.id}
              initialLiked={post.likedByMe}
              initialCount={post.likeCount}
            />
            <Link
              href={`/post/${post.id}`}
              className="pill text-zinc-500 hover:bg-zinc-100"
            >
              💬 {post.commentCount}
            </Link>
          </div>
        </div>
      </div>
    </li>
  );
}