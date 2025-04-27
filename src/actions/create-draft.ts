"use server";

import { auth } from "@/server/auth";
import { db } from "@/server/db";

export default async function createDraft() {
  const session = await auth();

  // Auth is required
  if (!session?.user.id) {
    return {
      errors: [{ message: "You must be logged in to create an item." }],
      success: false,
    };
  }

  // Create the item
  const newItem = await db.item.create({
    data: {
      campaign: session?.user.creatorCampaignId,
      user: {
        connect: {
          id: session.user.id,
        },
      },
    },
  });

  return {
    success: true,
    data: {
      id: newItem.id,
    },
  };
}
