import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { Header } from "@/components/header";
import { getOrCreateDbUser } from "@/lib/current-user";

export default async function PeoplePage() {
  await connection();
  

  const me = await getOrCreateDbUser();

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    select: { id: true, username: true, name: true },
  });

    return (
    <>
      {me && <Header userId={me.id} />}

      <main className="page-shell">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">People</h2>
          <p className="text-sm text-zinc-500">Find someone to follow</p>
        </div>

        <ul className="space-y-3">
          {users.map((user) => {
            const displayName = user.name ?? user.username;
            return (
              <li key={user.id}>
                <Link
                  href={`/u/${user.username}`}
                  className="card flex items-center gap-3 p-4"
                >
                  <div className="avatar">{displayName.charAt(0).toUpperCase()}</div>
                  <div className="min-w-0">
                    <p className="font-semibold">{displayName}</p>
                    <p className="text-sm text-zinc-500">@{user.username}</p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </main>
    </>
  );
}