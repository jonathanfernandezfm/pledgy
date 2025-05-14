import { isItemPermittedForUser } from "@/data/permissions";
import { env } from "@/env";
import { auth, signIn } from "@/server/auth";
import { authConfig } from "@/server/auth/config";
import { db } from "@/server/db";
import { s3 } from "@/server/s3";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import archiver, { type Archiver } from "archiver";
import { NextResponse, type NextRequest } from "next/server";
import { type Readable } from "stream";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session) {
    await signIn(authConfig.providers[0]?.id, { redirectTo: request.url ?? "" });
    return NextResponse.next();
  }
  const keysParam = request.nextUrl.searchParams.get("keys");
  const name = request.nextUrl.searchParams.get("name");
  if (!keysParam || keysParam.length === 0) {
    return new Response("Missing image keys", { status: 400 });
  }

  const file = await db.file.findFirst({
    select: {
      item: true,
    },
    where: {
      key: keysParam[0],
    },
  });

  if (!file?.item) {
    return NextResponse.redirect(new URL("/not-found", request.url));
  }

  const isUserAllowed = await isItemPermittedForUser(file.item, session);

  if (!isUserAllowed) {
    return NextResponse.redirect(new URL("/forbidden", request.url));
  }

  let imageKeys: string[];
  try {
    imageKeys = JSON.parse(keysParam); // Expect an array of image keys
    if (!Array.isArray(imageKeys)) throw new Error();
  } catch {
    return new Response("Invalid keys parameter", { status: 400 });
  }

  const stream = new ReadableStream({
    async start(controller) {
      const archive: Archiver = archiver("zip", { zlib: { level: 9 } });

      archive.on("data", (chunk) => controller.enqueue(chunk));
      archive.on("end", () => controller.close());
      archive.on("error", (err) => controller.error(err));

      for (const key of imageKeys) {
        try {
          const command = new GetObjectCommand({
            Bucket: env.S3_BUCKET,
            Key: key,
          });
          const { Body } = await s3.send(command);

          archive.append(Body as Readable, {
            name: key.split("/").pop() ?? "image.jpg", // Clean filename
          });
        } catch (err) {
          console.error("Error fetching image:", err);
        }
      }

      await archive.finalize();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename=${name?.replaceAll(" ", "") ?? "images.zip"}`,
    },
  });
}
