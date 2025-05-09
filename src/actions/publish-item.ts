"use server";

import { auth } from "@/server/auth";
import { db } from "@/server/db";
import logger from "@/server/logger";
import { revalidatePath } from "next/cache";

export default async function publishItem({ itemId }: { itemId: string }) {
  const session = await auth();

  logger.info(`Publish item ${JSON.stringify({ userId: session?.user.id, itemId })}`);
  // Auth is required
  if (!session?.user.id) {
    return {
      errors: [{ message: "You must be logged in to create an item." }],
      success: false,
    };
  }

  // Publish the item
  const newItem = await db.item.update({
    where: {
      id: itemId,
    },
    data: {
      status: "published",
    },
  });

  revalidatePath("/creator/items");

  return {
    success: true,
    data: {
      item: newItem,
    },
  };
}
