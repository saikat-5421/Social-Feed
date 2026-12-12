import { notFound } from "next/navigation";
import { toggleFollow } from "@/app/actions";
import { PostCard } from "@/components/post-card";
import { getOrCreateDbUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";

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
    <main className="mx-auto max-w-xl space-y-6 p-6">
      <header className="space-y-2">
        <h1 className="text-xl font-bold">{profile.name ?? profile.username}</h1>
        <p className="text-gray-500">@{profile.username}</p>
        {profile.bio && <p>{profile.bio}</p>}
        <p className="text-sm">
          <span className="font-semibold">{followerCount}</span> followers ·{" "}
          <span className="font-semibold">{followingCount}</span> following
        </p>

        {!isOwnProfile && me && (
          <form action={toggleFollow}>
            <input type="hidden" name="targetId" value={profile.id} />
            <button
              type="submit"
              className={`rounded px-4 py-2 ${isFollowing ? "border" : "bg-black text-white"}`}
            >
              {isFollowing ? "Unfollow" : "Follow"}
            </button>
          </form>
        )}
      </header>

      <ul className="space-y-4">
        {postsWithLikes.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </ul>
    </main>
  );
}