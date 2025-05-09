"use server";

import { deleteFile } from "@/lib/s3";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import logger from "@/server/logger";
import { revalidatePath } from "next/cache";

export default async function deleteItem(id: string) {
  const session = await auth();

  logger.info(`Delete item ${JSON.stringify({ userId: session?.user.id })}`);
  // Auth is required
  if (!session?.user.id) {
    return {
      errors: [{ message: "You must be logged in to create an item." }],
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

  for (const file of item.files) {
    try {
      await deleteFile(file.key);

      await db.file.delete({
        where: {
          id: file.id,
        },
      });

      logger.info(`Removed file: ${file.key}`);
    } catch (error) {
      logger.error(`Failed to remove file ${file.key}:`, error);
    }
  }

  await db.item.delete({
    where: {
      id,
    },
  });

  revalidatePath(`/creator/items`);
}
