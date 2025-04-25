"use server";

import { env } from "@/env";
import { deleteFile, moveFile } from "@/lib/s3";
import { CreateItemSchema } from "@/schemas/CreateItemSchema";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { logger } from "@/server/logger";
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
  const filesToRemove = item.files.filter((file) => !keysToKeep.has(file.key));

  for (const file of filesToRemove) {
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
  });

  const allFileKeys = [...images, ...files];
  const reorderedFiles = [];

  // ORDER ARRAY
  for (const key of allFileKeys) {
    const file = item.files.find((file) => file.key === key);

    if (!file) {
      logger.error(`File not found for key: ${key}`);
      continue;
    }

    reorderedFiles.push(file);
  }

  // ORDER FILES
  for (const file of reorderedFiles) {
    try {
      await db.file.update({
        where: {
          key: file.key,
        },
        data: {
          item: {
            connect: {
              id: newItem.id,
            },
          },
        },
      });
      logger.info(`Reordered file: ${file.key}`);
    } catch (error) {
      logger.error(`Failed to reorder file ${file.key}:`, error);
    }
  }

  // MOVE FILES
  for (const key of allFileKeys) {
    if (key.includes(`${session.user.id}/${newItem.id}`)) {
      logger.error(`File already exists for key: ${key}`);
      continue;
    }

    const file = await db.file.findUnique({
      where: {
        key,
      },
    });

    if (!file) {
      logger.error(`File not found for key: ${key}`);
      continue;
    }

    await moveFile(key, `${session.user.id}/${newItem.id}/${file.name}`);

    await db.file.update({
      where: {
        key,
      },
      data: {
        key: `${session.user.id}/${newItem.id}/${file.name}`,
        url: `https://${env.S3_BUCKET}.${env.S3_BUCKET_URL}/${session.user.id}/${newItem.id}/${file.name}`,
        item: {
          connect: {
            id: newItem.id,
          },
        },
      },
    });
  }

  revalidatePath(`/creator/items/${newItem.id}`);

  return {
    success: true,
  };
}
