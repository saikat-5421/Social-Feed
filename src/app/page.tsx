import Link from "next/link";
import { CreatePost } from "@/components/create-post";
import { PostCard } from "@/components/post-card";
import { getOrCreateDbUser } from "@/lib/current-user";
import { getFeedPage } from "@/lib/feed";
import { Header } from "@/components/header";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ beforeDate?: string; beforeId?: string }>;
}) {
  const { beforeDate, beforeId } = await searchParams;
  const me = await getOrCreateDbUser();
  if (!me) return null;

  const cursor =
    beforeDate && beforeId ? { createdAt: new Date(beforeDate), id: beforeId } : undefined;

  const { posts, nextCursor } = await getFeedPage(me.id, cursor);

  return (
    <main className="mx-auto max-w-xl space-y-6 p-6">
      <Header userId={me.id} username={me.username} />

      <CreatePost />

      <ul className="space-y-4">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </ul>

      {posts.length === 0 && (
        <p className="text-gray-500">No posts yet. Follow someone to see their posts here.</p>
      )}

      {nextCursor && (
        <Link
          href={`/?beforeDate=${nextCursor.createdAt.toISOString()}&beforeId=${nextCursor.id}`}
          className="block text-center text-sm underline"
        >
          Load more
        </Link>
      )}
    </main>
  );
}