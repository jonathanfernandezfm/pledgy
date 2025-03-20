"use server";

import { CreateItemSchema } from "@/schemas/CreateItemSchema";
import { auth } from "@/server/auth";
import { s3 } from "@/server/s3";
import { type z } from "zod";

export default async function uploadFile(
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

  const { files } = validatedFields.data;

  console.log(files[0]);
  const file = files[0];

  if (!file) {
    return {
      errors: [{ message: "No file provided." }],
      success: false,
    };
  }

  const buffer = await file.arrayBuffer();

  const result = await s3.putObject(
    "patreon-delivery",
    `${session?.user.id}/${file.name}`,
    Buffer.from(buffer),
    file.size,
  );

  console.log(result);

  // await db.item.create({
  //   data: {
  //     title,
  //     description,
  //     startDate,
  //     endDate,
  //     month,
  //     year,
  //     user: {
  //       connect: {
  //         id: session.user.id,
  //       },
  //     },
  //   },
  // });

  return {
    success: true,
  };
}
