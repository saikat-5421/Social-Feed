"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getOrCreateDbUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { randomUUID } from "crypto";
import { createSignedUpload, getPublicUrl } from "@/lib/storage";





const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export async function requestImageUpload(contentType: string) {
  const user = await getOrCreateDbUser();
  if (!user) throw new Error("You must be signed in to upload");

  const ext = ALLOWED_IMAGE_TYPES[contentType];
  if (!ext) throw new Error("Unsupported image type");

  // Files are stored under the user's own folder
  const path = `${user.id}/${randomUUID()}.${ext}`;
  const { signedUrl } = await createSignedUpload(path);

  return { signedUrl, publicUrl: getPublicUrl(path) };
}




const postSchema = z
  .object({
    content: z.string().trim().max(500),
    imageUrl: z.string().url().optional(),
  })
  .refine((d) => d.content.length > 0 || d.imageUrl, "Post needs text or an image"
);

export async function createPost(formData: FormData) {
  const user = await getOrCreateDbUser();
  if (!user) throw new Error("You must be signed in to post");

  const parsed = postSchema.parse({
    content: formData.get("content") ?? "",
    imageUrl: formData.get("imageUrl") || undefined,
  });

  // Only accept images from this user's own folder in our bucket
  if (parsed.imageUrl) {
    const prefix = getPublicUrl(`${user.id}/`).replace(/[^/]*$/, "");
    if (!parsed.imageUrl.startsWith(prefix)) {
      throw new Error("Invalid image URL");
    }
  }

  await prisma.post.create({
    data: {
      authorId: user.id,
      content: parsed.content,
      imageUrl: parsed.imageUrl,
    },
  });

  revalidatePath("/");
}




export async function toggleFollow(formData: FormData) {
  const me = await getOrCreateDbUser();
  if (!me) throw new Error("You must be signed in to follow");

  const targetId = String(formData.get("targetId"));
  if (targetId === me.id) return;

  const existing = await prisma.follow.findUnique({
    where: { followerId_followingId: { followerId: me.id, followingId: targetId } },
  });

  if (existing) {
    await prisma.follow.delete({ where: { id: existing.id } });
  } else {
    await prisma.$transaction([
      prisma.follow.create({
        data: { followerId: me.id, followingId: targetId },
      }),
      prisma.notification.create({
        data: { recipientId: targetId, actorId: me.id, type: "FOLLOW" },
      }),
    ]);
  }

  revalidatePath("/", "layout");
}




export async function toggleLike(formData: FormData) {
  const me = await getOrCreateDbUser();
  if (!me) throw new Error("You must be signed in to like");

  const postId = String(formData.get("postId"));

  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: { authorId: true },
  });
  if (!post) throw new Error("Post not found");

  const existing = await prisma.like.findUnique({
    where: { userId_postId: { userId: me.id, postId } },
  });

  await prisma.$transaction(async (tx) => {
    if (existing) {
      await tx.like.delete({ where: { id: existing.id } });
      await tx.post.update({
        where: { id: postId },
        data: { likeCount: { decrement: 1 } },
      });
    } else {
      await tx.like.create({ data: { userId: me.id, postId } });
      await tx.post.update({
        where: { id: postId },
        data: { likeCount: { increment: 1 } },
      });
      // Don't notify people about their own likes
      if (post.authorId !== me.id) {
        await tx.notification.create({
          data: { recipientId: post.authorId, actorId: me.id, type: "LIKE", postId },
        });
      }
    }
  });

  revalidatePath("/", "layout");
}





const commentSchema = z.object({
  postId: z.string().min(1),
  body: z.string().trim().min(1, "Comment cannot be empty").max(280),
});

export async function addComment(formData: FormData) {
  const me = await getOrCreateDbUser();
  if (!me) throw new Error("You must be signed in to comment");

  const parsed = commentSchema.parse({
    postId: formData.get("postId"),
    body: formData.get("body"),
  });

  const post = await prisma.post.findUnique({
    where: { id: parsed.postId },
    select: { authorId: true },
  });
  if (!post) throw new Error("Post not found");

  await prisma.$transaction([
    prisma.comment.create({
      data: { authorId: me.id, postId: parsed.postId, body: parsed.body },
    }),
    prisma.post.update({
      where: { id: parsed.postId },
      data: { commentCount: { increment: 1 } },
    }),
    ...(post.authorId !== me.id
      ? [
          prisma.notification.create({
            data: {
              recipientId: post.authorId,
              actorId: me.id,
              type: "COMMENT",
              postId: parsed.postId,
            },
          }),
        ]
      : []),
  ]);

  revalidatePath("/", "layout");
}





export async function markNotificationsRead() {
  const me = await getOrCreateDbUser();
  if (!me) throw new Error("You must be signed in");

  await prisma.notification.updateMany({
    where: { recipientId: me.id, read: false },
    data: { read: true },
  });

  revalidatePath("/", "layout");
}