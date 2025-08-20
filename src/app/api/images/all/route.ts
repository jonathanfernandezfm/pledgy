import { env } from "@/env";
import { s3 } from "@/server/s3";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import archiver, { type Archiver } from "archiver";
import { type NextRequest } from "next/server";
import { type Readable } from "stream";

export async function GET(request: NextRequest) {
  const keysParam = request.nextUrl.searchParams.get("keys");
  const name = request.nextUrl.searchParams.get("name");
  if (!keysParam) {
    return new Response("Missing image keys", { status: 400 });
  }

  let imageKeys: string[];
  try {
    imageKeys = JSON.parse(keysParam);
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
            Bucket: env.S3_BUCKET_IMAGES,
            Key: key,
          });
          const { Body } = await s3.send(command);

          const fileName = key.split("/").pop();
          archive.append(Body as Readable, {
            name: fileName?.substring(fileName.indexOf("-") + 1) ?? "image.jpg",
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
      "Content-Disposition": `attachment; filename=${encodeURIComponent(name?.replaceAll(" ", "") ?? "images.zip")}`,
    },
  });
}
