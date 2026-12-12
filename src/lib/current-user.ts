import { currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export async function getOrCreateDbUser() {
  const clerkUser = await currentUser();
  if (!clerkUser) return null;

  return prisma.user.upsert({
    where: { id: clerkUser.id },
    update: {
      name: clerkUser.fullName,
      image: clerkUser.imageUrl,
    },
    create: {
      id: clerkUser.id,
      username: clerkUser.username ?? `user_${clerkUser.id.slice(-8)}`,
      name: clerkUser.fullName,
      image: clerkUser.imageUrl,
    },
  });
}