import { notFound } from "next/navigation";
import { toggleFollow } from "@/app/actions";
import { PostCard } from "@/components/post-card";
import { getOrCreateDbUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { Header } from "@/components/header";

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const profile = await prisma.user.findUnique({ where: { username } });
  if (!profile) notFound();

  const me = await getOrCreateDbUser();
  const isOwnProfile = me?.id === profile.id;

  const isFollowing = me
    ? !!(await prisma.follow.findUnique({
        where: { followerId_followingId: { followerId: me.id, followingId: profile.id } },
      }))
    : false;

  const posts = await prisma.post.findMany({
    where: { authorId: profile.id },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: 20,
    include: {
      author: { select: { username: true, name: true } },
      likes: me ? { where: { userId: me.id }, select: { id: true } } : false,
    },
  });

  const postsWithLikes = posts.map(({ likes, ...post }) => ({
    ...post,
    likedByMe: Array.isArray(likes) && likes.length > 0,
  }));

  const [followerCount, followingCount] = await Promise.all([
    prisma.follow.count({ where: { followingId: profile.id } }),
    prisma.follow.count({ where: { followerId: profile.id } }),
  ]);

    return (
    <>
      {me && <Header userId={me.id} />}

      <main className="page-shell">
        <section className="card overflow-hidden p-0">
          <div className="h-24 bg-linear-to-r from-indigo-500 via-violet-500 to-fuchsia-500" />

          <div className="px-5 pb-5">
            <div className="-mt-10 flex items-end justify-between">
              <div className="avatar h-20 w-20 text-2xl ring-4 ring-white">
                {(profile.name ?? profile.username).charAt(0).toUpperCase()}
              </div>

              {!isOwnProfile && me && (
                <form action={toggleFollow}>
                  <input type="hidden" name="targetId" value={profile.id} />
                  <button type="submit" className={isFollowing ? "btn-ghost" : "btn-primary"}>
                    {isFollowing ? "Unfollow" : "Follow"}
                  </button>
                </form>
              )}
            </div>

            <h1 className="mt-3 text-xl font-bold tracking-tight">
              {profile.name ?? profile.username}
            </h1>
            <p className="text-sm text-zinc-500">@{profile.username}</p>
            {profile.bio && <p className="mt-3 text-[15px] text-zinc-700">{profile.bio}</p>}

            <div className="mt-4 flex gap-6 text-sm">
              <p>
                <span className="font-bold">{followingCount}</span>{" "}
                <span className="text-zinc-500">following</span>
              </p>
              <p>
                <span className="font-bold">{followerCount}</span>{" "}
                <span className="text-zinc-500">followers</span>
              </p>
            </div>
          </div>
        </section>

        <ul className="space-y-4">
          {postsWithLikes.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </ul>

        {postsWithLikes.length === 0 && (
          <p className="text-center text-sm text-zinc-500">No posts yet.</p>
        )}
      </main>
    </>
  );
}