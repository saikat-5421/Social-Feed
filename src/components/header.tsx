import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { prisma } from "@/lib/prisma";

export async function Header({ userId }: { userId: string }) {
  const unread = await prisma.notification.count({
    where: { recipientId: userId, read: false },
  });

  return (
    <header className="sticky top-0 z-10 border-b border-zinc-200/70 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-xl items-center justify-between px-4 py-3">
        <Link
          href="/"
          className="bg-linear-to-r from-indigo-500 to-violet-500 bg-clip-text text-lg font-extrabold tracking-tight text-transparent"
        >
          Social Feed
        </Link>

        <nav className="flex items-center gap-1">
          <Link href="/people" className="nav-link">
            People
          </Link>
          <Link href="/notifications" className="nav-link">
            Alerts
            {unread > 0 && <span className="badge">{unread}</span>}
          </Link>
          <div className="ml-2">
            <UserButton />
          </div>
        </nav>
      </div>
    </header>
  );
}