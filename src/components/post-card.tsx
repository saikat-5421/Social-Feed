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
  return (
    <li className="rounded border p-4">
      <Link href={`/u/${post.author.username}`} className="text-sm font-semibold hover:underline">
        @{post.author.username}
      </Link>
      <p className="mt-1 whitespace-pre-wrap">{post.content}</p>
      {post.imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={post.imageUrl} alt="" className="mt-2 w-full rounded" />
      )}
      <div className="mt-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <LikeButton
            postId={post.id}
            initialLiked={post.likedByMe}
            initialCount={post.likeCount}
          />
          <Link href={`/post/${post.id}`} className="text-sm text-gray-600 hover:underline">
            💬 {post.commentCount}
          </Link>
        </div>
        <p className="text-xs text-gray-500">{post.createdAt.toLocaleString()}</p>
      </div>
    </li>
  );
}