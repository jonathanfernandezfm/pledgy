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

  const abortController = new AbortController();
  let timedOut = false;
  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => {
      timedOut = true;
      abortController.abort();
      reject(new Error("Request timed out"));
    }, 10000);
  });

  const streamPromise = new Promise<ReadableStream>((resolve, reject) => {
    let finished = false;
    const stream = new ReadableStream({
      async start(controller) {
        const archive: Archiver = archiver("zip", { zlib: { level: 9 } });

        archive.on("data", (chunk) => controller.enqueue(chunk));
        archive.on("end", () => {
          finished = true;
          controller.close();
          resolve(stream);
        });
        archive.on("error", (err) => {
          controller.error(err);
          reject(err);
        });

        abortController.signal.addEventListener("abort", () => {
          if (!finished) {
            reject(new Error("Request timed out"));
          }
        });

        for (const key of imageKeys) {
          try {
            const command = new GetObjectCommand({
              Bucket: env.S3_BUCKET_IMAGES,
              Key: key,
            });
            const { Body } = await s3.send(command, { abortSignal: abortController.signal });

            const fileName = key.split("/").pop();
            archive.append(Body as Readable, {
              name: fileName?.substring(fileName.indexOf("-") + 1) ?? "image.jpg",
            });
          } catch (err) {
            if (abortController.signal.aborted) {
              // Don't resolve the stream, just break
              break;
            }
            console.error("Error fetching image:", err);
          }
        }

        await archive.finalize();
      },
      cancel() {
        abortController.abort();
      },
    });
  });

  try {
    const stream = await Promise.race([streamPromise, timeoutPromise]);
    return new Response(stream, {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename=${encodeURIComponent(name?.replaceAll(" ", "") ?? "images.zip")}`,
      },
    });
  } catch (err) {
    return new Response("Request timed out", { status: 500 });
  }
}
