"use server";

import { auth } from "@/server/auth";
import { db } from "@/server/db";
import logger from "@/server/logger";
import { revalidatePath } from "next/cache";

export async function deleteCollection(collectionId: string) {
  const session = await auth();

  if (!session?.user?.id || !session.user.creatorCampaignId) {
    return {
      success: false,
      error: "Not authorized",
    };
  }

  try {
    const collection = await db.collection.findFirst({
      where: {
        id: collectionId,
        campaign: {
          patreonId: session.user.creatorCampaignId,
          userId: session.user.id,
        },
      },
      select: { id: true },
    });

    if (!collection) {
      return { success: false, error: "Collection not found" };
    }

    await db.collection.delete({
      where: { id: collectionId },
    });

    revalidatePath("/creator/collections");

    return { success: true };
  } catch (error) {
    logger.error("Error deleting collection", error);
    return {
      success: false,
      error: "Failed to delete collection",
    };
  }
}
