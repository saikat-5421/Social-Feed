import { prisma } from "@/lib/prisma";

const PAGE_SIZE = 20;

type Cursor = { createdAt: Date; id: string };

export async function getFeedPage(userId: string, cursor?: Cursor) {
  const following = await prisma.follow.findMany({
    where: { followerId: userId },
    select: { followingId: true },
  });
  const authorIds = [userId, ...following.map((f) => f.followingId)];

  const rows = await prisma.post.findMany({
    where: {
      authorId: { in: authorIds },
      ...(cursor && {
        OR: [
          { createdAt: { lt: cursor.createdAt } },
          { createdAt: cursor.createdAt, id: { lt: cursor.id } },
        ],
      }),
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: PAGE_SIZE + 1,
    include: {
      author: { select: { username: true, name: true } },
      // Only fetch this user's own like, if one exists
      likes: { where: { userId }, select: { id: true } },
    },
  });

  const hasMore = rows.length > PAGE_SIZE;
  const page = hasMore ? rows.slice(0, PAGE_SIZE) : rows;
  const last = page.at(-1);

  return {
    posts: page.map(({ likes, ...post }) => ({
      ...post,
      likedByMe: likes.length > 0,
    })),
    nextCursor: hasMore && last ? { createdAt: last.createdAt, id: last.id } : null,
  };
}