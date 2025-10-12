"use server";

import { removeFilesFromItem, reorderItemImages } from "@/lib/files";
import { CreateItemSchema, months } from "@/schemas/CreateItemSchema";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import logger from "@/server/logger";
import { type File } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { type z } from "zod";

export default async function editItem(id: string, values: z.infer<typeof CreateItemSchema>, publishOnSave: boolean) {
  const session = await auth();

  logger.info(`Edit item ${JSON.stringify({ userId: session?.user.id, itemId: id })}`);
  // Auth is required
  if (!session?.user.id) {
    return {
      errors: [{ message: "You must be logged in to create an item." }],
      success: false,
    };
  }

  const user = await db.user.findUnique({
    where: {
      id: session.user.id,
    },
  });

  if (!user) {
    return {
      errors: [{ message: "User not found." }],
      success: false,
    };
  }

  // Find the item
  const item = await db.item.findUnique({
    where: {
      id,
    },
    include: {
      files: true,
    },
  });

  if (!item) {
    return {
      errors: [{ message: "Item not found." }],
      success: false,
    };
  }

  // Validate the fields
  const validatedFields = CreateItemSchema.safeParse(values);

  if (!validatedFields.success) {
    return { errors: validatedFields.error.flatten(), success: false };
  }

  const { title, description, startDate, endDate, month, year, images, files, tags, permanent, campaign, rewardTier, tier, isReward, collections } = validatedFields.data;

  const keysToKeep = new Set<string>([...images, ...files]);
  const filesToRemove = item.files.filter((file: File) => !keysToKeep.has(file.key));

  // REMOVE FILES
  await removeFilesFromItem(filesToRemove);

  // Update the item
  const newItem = await db.item.update({
    where: {
      id,
    },
    data: {
      title,
      campaign,
      description,
      startDate,
      endDate,
      month: months.indexOf(month!),
      year,
      rewardTier,
      tier,
      isReward,
      permanent,
      tags,
      status: publishOnSave ? "published" : item.status === "draft" ? "draft" : "published",
      collections: {
        connect: collections.map((collection) => ({ id: collection })),
      },
    },
    include: {
      files: true,
    },
  });

  const allFileKeys = [...images, ...files];
  await reorderItemImages(newItem.id, allFileKeys);

  revalidatePath(`/creator/items/${newItem.id}`);

  return {
    success: true,
  };
}
