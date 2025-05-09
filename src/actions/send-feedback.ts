"use server";

import { auth } from "@/server/auth";
import { db } from "@/server/db";

export default async function sendFeedback(message: string) {
  const session = await auth();

  // Auth is required
  if (!session?.user.id) {
    return {
      errors: [{ message: "You must be logged in to create an item." }],
      success: false,
    };
  }

  const feedback = await db.feedback.create({
    data: {
      message,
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
      id: feedback.id,
    },
  };
}
