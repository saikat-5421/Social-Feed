import { notFound } from "next/navigation";
import { PostCard } from "@/components/post-card";
import { CommentForm } from "@/components/comment-form";
import { getOrCreateDbUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";

export default async function PostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const me = await getOrCreateDbUser();

  const post = await prisma.post.findUnique({
    where: { id },
    include: {
      author: { select: { username: true, name: true } },
      likes: me ? { where: { userId: me.id }, select: { id: true } } : false,
    },
  });
  if (!post) notFound();

  const comments = await prisma.comment.findMany({
    where: { postId: id },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    include: { author: { select: { username: true } } },
  });

  const { likes, ...postData } = post;
  const postWithLike = {
    ...postData,
    likedByMe: Array.isArray(likes) && likes.length > 0,
  };

  return (
    <main className="mx-auto max-w-xl space-y-6 p-6">
      <ul>
        <PostCard post={postWithLike} />
      </ul>

      {me && <CommentForm postId={post.id} />}

      <section className="space-y-3">
        <h2 className="font-semibold">Comments</h2>
        {comments.length === 0 && <p className="text-gray-500">No comments yet.</p>}
        {comments.map((c) => (
          <div key={c.id} className="rounded border p-3">
            <p className="text-sm font-semibold">@{c.author.username}</p>
            <p className="mt-1 whitespace-pre-wrap">{c.body}</p>
            <p className="mt-1 text-xs text-gray-500">{c.createdAt.toLocaleString()}</p>
          </div>
        ))}
      </section>
    </main>
  );
}