"use server";

import { linkFilesToItem, removeFilesFromItem, reorderFiles } from "@/lib/files";
import { CreateItemSchema } from "@/schemas/CreateItemSchema";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { type File } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { type z } from "zod";

export default async function editItem(id: string, values: z.infer<typeof CreateItemSchema>) {
  const session = await auth();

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

  // Validate the fields
  const validatedFields = CreateItemSchema.safeParse(values);

  if (!validatedFields.success) {
    return { errors: validatedFields.error.flatten(), success: false };
  }

  const { title, description, startDate, endDate, month, year, images, files, campaign } = validatedFields.data;

  const keysToKeep = new Set([...images, ...files]);
  const filesToRemove = (item.files as File[]).filter((file: File) => !keysToKeep.has(file.key));

  // REMOVE FILES
  await removeFilesFromItem(filesToRemove);

  // Link files
  const filesToAdd = Array.from(keysToKeep).filter((key) => !(item.files as File[]).some((file) => file.key === key));
  await linkFilesToItem(item.id, filesToAdd);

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
      month,
      year,
    },
    include: {
      files: true,
    },
  });

  await reorderFiles(newItem, images, files);

  revalidatePath(`/creator/items/${newItem.id}`);

  return {
    success: true,
  };
}
