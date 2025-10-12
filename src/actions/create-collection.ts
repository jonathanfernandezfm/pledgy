"use server";

import { CreateCollectionSchema } from "@/schemas/CreateCollectionSchema";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import logger from "@/server/logger";
import { revalidatePath } from "next/cache";
import { z } from "zod";

export async function createCollection(values: z.infer<typeof CreateCollectionSchema>) {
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

  const campaign = await db.campaign.findFirst({
    where: {
      patreonId: session.user.creatorCampaignId,
      userId: session.user.id,
    },
  });

  if (!campaign) {
    return {
      success: false,
      error: "Not authorized",
    };
  }

  try {
    await db.collection.create({
      data: {
        name: parsed.data.name,
        description: parsed.data.description || null,
        image: parsed.data.image || null,
        campaignId: campaign.id,
      },
    });

    revalidatePath("/creator/collections");

    return { success: true };
  } catch (error) {
    logger.error("Error creating collection", error);
    return {
      success: false,
      error: "Failed to create collection",
    };
  }
}
