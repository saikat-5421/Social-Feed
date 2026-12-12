import Link from "next/link";
import { markNotificationsRead } from "@/app/actions";
import { getOrCreateDbUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { Header } from "@/components/header";

const MESSAGES = {
  LIKE: "liked your post",
  COMMENT: "commented on your post",
  FOLLOW: "started following you",
} as const;

export default async function NotificationsPage() {
  const me = await getOrCreateDbUser();
  if (!me) return null;

  const items = await prisma.notification.findMany({
    where: { recipientId: me.id },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: 50,
    include: { actor: { select: { username: true } } },
  });

    return (
    <>
      <Header userId={me.id} />

      <main className="page-shell">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Notifications</h2>
            <p className="text-sm text-zinc-500">Likes, comments, and new followers</p>
          </div>

          <form action={markNotificationsRead}>
            <button type="submit" className="btn-ghost">
              Mark all as read
            </button>
          </form>
        </div>

        {items.length === 0 && (
          <div className="card text-center text-sm text-zinc-500">
            Nothing yet. Activity will show up here.
          </div>
        )}

        <ul className="space-y-3">
          {items.map((n) => (
            <li key={n.id}>
              <Link
                href={n.postId ? `/post/${n.postId}` : `/u/${n.actor.username}`}
                className={`card flex items-center gap-3 p-4 ${
                  n.read ? "" : "border-indigo-200 bg-indigo-50/60"
                }`}
              >
                <div className="avatar">{n.actor.username.charAt(0).toUpperCase()}</div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm">
                    <span className="font-semibold">@{n.actor.username}</span>{" "}
                    {MESSAGES[n.type]}
                  </p>
                  <time className="text-xs text-zinc-400">
                    {n.createdAt.toLocaleString()}
                  </time>
                </div>

                {!n.read && <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />}
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}