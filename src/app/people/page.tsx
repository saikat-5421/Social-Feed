import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";

export default async function PeoplePage() {
  await connection();

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    select: { id: true, username: true, name: true },
  });

  return (
    <main className="mx-auto max-w-xl space-y-4 p-6">
      <h1 className="text-xl font-bold">People</h1>
      <ul className="space-y-2">
        {users.map((user) => (
          <li key={user.id}>
            <Link href={`/u/${user.username}`} className="underline">
              @{user.username}
            </Link>
            {user.name && <span className="text-gray-500"> · {user.name}</span>}
          </li>
        ))}
      </ul>
    </main>
  );
}