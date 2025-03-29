"use server";

import { env } from "@/env";
import { moveFile } from "@/lib/s3";
import { CreateItemSchema } from "@/schemas/CreateItemSchema";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { logger } from "@/server/logger";
import { revalidatePath } from "next/cache";
import { type z } from "zod";

export default async function editItem(id: string, values: z.infer<typeof CreateItemSchema>, keys: string[]) {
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

  const { title, description, startDate, endDate, month, year, mainImage, campaign } = validatedFields.data;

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

  if (mainImage) {
    await db.file.updateMany({
      where: {
        itemId: id,
      },
      data: {
        primary: false,
      },
    });

    await db.file.updateMany({
      where: {
        itemId: id,
        name: mainImage,
      },
      data: {
        primary: true,
      },
    });
  }

  // Move and connect the files to the item
  for (const key of keys) {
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
        primary: file.name === mainImage,
        item: {
          connect: {
            id: newItem.id,
          },
        },
      },
    });
  }

  revalidatePath(`/creator/rewards/items/${newItem.id}`);

  return {
    success: true,
  };
}
