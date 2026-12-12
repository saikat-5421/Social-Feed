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
    <div className="feed-dark">
      <Header userId={me.id} />

      <main className="page-shell">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-800">Home</h2>
          <p className="text-sm text-zinc-500">Signed in as @{me.username}</p>
        </div>

        <CreatePost />

        {posts.length === 0 && (
          <div className="card text-center">
            <p className="font-semibold">Your feed is quiet</p>
            <p className="mt-1 text-sm text-zinc-500">
              Follow people from the{" "}
              <Link href="/people" className="font-medium text-zinc-800 hover:underline">
                People
              </Link>{" "}
              page to see their posts here.
            </p>
          </div>
        )}

        <ul className="space-y-4">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </ul>

        {nextCursor && (
          <div className="flex justify-center">
            <Link
              href={`/?beforeDate=${nextCursor.createdAt.toISOString()}&beforeId=${nextCursor.id}`}
              className="btn-ghost"
            >
              Load more
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}