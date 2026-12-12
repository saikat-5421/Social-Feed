import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { prisma } from "@/lib/prisma";

export async function Header({ userId, username }: { userId: string; username: string }) {
  const unread = await prisma.notification.count({
    where: { recipientId: userId, read: false },
  });

  return (
    <div className="flex items-center justify-between">
      <h1 className="text-xl font-bold">Welcome, {username}</h1>
      <div className="flex items-center gap-4">
        <Link href="/people" className="text-sm underline">
          People
        </Link>
        <Link href="/notifications" className="text-sm underline">
          Notifications
          {unread > 0 && (
            <span className="ml-1 rounded-full bg-red-600 px-2 py-0.5 text-xs text-white">
              {unread}
            </span>
          )}
        </Link>
        <UserButton />
      </div>
    </div>
  );
}