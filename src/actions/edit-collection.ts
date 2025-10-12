"use server";

import { CreateCollectionSchema } from "@/schemas/CreateCollectionSchema";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import logger from "@/server/logger";
import { revalidatePath } from "next/cache";
import { z } from "zod";

export async function editCollection(collectionId: string, values: z.infer<typeof CreateCollectionSchema>) {
  const session = await auth();

  if (!session?.user?.id || !session.user.creatorCampaignId) {
    return {
      success: false,
      error: "Not authorized",
    };
  }

  const parsed = CreateCollectionSchema.safeParse(values);

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.flatten().formErrors.join(", "),
    };
  }

  try {
    const existing = await db.collection.findFirst({
      where: {
        id: collectionId,
        campaign: {
          patreonId: session.user.creatorCampaignId,
          userId: session.user.id,
        },
      },
      select: { id: true },
    });

    if (!existing) {
      return { success: false, error: "Collection not found" };
    }

    await db.collection.update({
      where: { id: collectionId },
      data: {
        name: parsed.data.name,
        description: parsed.data.description || null,
        image: parsed.data.image || null,
      },
    });

    revalidatePath("/creator/collections");
    revalidatePath(`/creator/collections/${collectionId}`);

    return { success: true };
  } catch (error) {
    logger.error("Error updating collection", error);
    return {
      success: false,
      error: "Failed to update collection",
    };
  }
}
