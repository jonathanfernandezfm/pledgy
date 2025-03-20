"use server";

import { CreateItemSchema } from "@/schemas/CreateItemSchema";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { type z } from "zod";

export default async function createItem(
  values: z.infer<typeof CreateItemSchema>,
) {
  const session = await auth();
  console.log("SESSION", session);

  if (!session?.user.id) {
    return {
      errors: [{ message: "You must be logged in to create an item." }],
      success: false,
    };
  }

  const validatedFields = CreateItemSchema.safeParse(values);

  if (!validatedFields.success) {
    return { errors: validatedFields.error.flatten(), success: false };
  }

  const { title, description, startDate, endDate, month, year, files, images } =
    validatedFields.data;

  await db.item.create({
    data: {
      title,
      description,
      startDate,
      endDate,
      month,
      year,
      user: {
        connect: {
          id: session.user.id,
        },
      },
    },
  });

  return {
    success: true,
  };
}
