import { notFound } from "next/navigation";
import { PostCard } from "@/components/post-card";
import { CommentForm } from "@/components/comment-form";
import { getOrCreateDbUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { Header } from "@/components/header";
import Link from "next/link";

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
    <>
      {me && <Header userId={me.id} />}

      <main className="page-shell">
        <Link href="/" className="text-sm font-medium text-indigo-600 hover:underline">
          ← Back to feed
        </Link>

        <ul className="space-y-4">
          <PostCard post={postWithLike} />
        </ul>

        {me && <CommentForm postId={post.id} />}

        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
            Comments · {comments.length}
          </h2>

          {comments.length === 0 && (
            <p className="card text-center text-sm text-zinc-500">
              No comments yet. Start the conversation.
            </p>
          )}

          {comments.map((comment) => (
            <div key={comment.id} className="card flex gap-3 p-4">
              <div className="avatar h-8 w-8 text-xs">
                {comment.author.username.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm">
                  <span className="font-semibold">@{comment.author.username}</span>
                  <time className="ml-2 text-xs text-zinc-400">
                    {comment.createdAt.toLocaleString()}
                  </time>
                </p>
                <p className="mt-1 whitespace-pre-wrap text-[15px] text-zinc-800">
                  {comment.body}
                </p>
              </div>
            </div>
          ))}
        </section>
      </main>
    </>
  );
}