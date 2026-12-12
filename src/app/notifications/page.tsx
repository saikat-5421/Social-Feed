import Link from "next/link";
import { markNotificationsRead } from "@/app/actions";
import { getOrCreateDbUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";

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
    <main className="mx-auto max-w-xl space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Notifications</h1>
        <form action={markNotificationsRead}>
          <button type="submit" className="text-sm underline">
            Mark all as read
          </button>
        </form>
      </div>

      {items.length === 0 && <p className="text-gray-500">Nothing yet.</p>}

      <ul className="space-y-2">
        {items.map((n) => (
          <li key={n.id} className={`rounded border ${n.read ? "" : "bg-blue-50"}`}>
            <Link
              href={n.postId ? `/post/${n.postId}` : `/u/${n.actor.username}`}
              className="block p-3"
            >
              <span className="font-semibold">@{n.actor.username}</span>{" "}
              {MESSAGES[n.type]}
              <span className="mt-1 block text-xs text-gray-500">
                {n.createdAt.toLocaleString()}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}