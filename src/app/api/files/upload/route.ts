import { env } from "@/env";
import { hash } from "@/lib/utils";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { logger } from "@/server/logger";
import { s3 } from "@/server/s3";
import { Upload } from "@aws-sdk/lib-storage";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();

  // Auth is required
  if (!session?.user?.id) {
    return new NextResponse(JSON.stringify({ error: "You must be logged in to upload." }), { status: 401 });
  }

  // Get the file from the request
  const formData = await req.formData();
  const file = formData.get("file") as File;
  if (!file) {
    return new NextResponse(JSON.stringify({ error: "No file provided." }), {
      status: 400,
    });
  }

  // Convert the file to a buffer
  const buffer = Buffer.from(await file.arrayBuffer());

  // Create the S3 upload parameters
  const params = {
    Bucket: env.S3_BUCKET,
    Key: `temp/${hash()}`,
    Body: buffer,
    ContentType: file.type,
  };

  // Upload the file to S3
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const upload = new Upload({
        client: s3,
        params,
      });

      upload.on("httpUploadProgress", (progress) => {
        logger.debug("📁 Upload progress:", progress);
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(progress)}\n\n`));
      });

      try {
        const response = await upload.done();
        logger.debug("FINISH", response);
        console.log(response);
        controller.enqueue(encoder.encode(`data: {"success": {"key": "${response.Key}","url": "${response.Location}"}}\n\n`));

        const type = formData.get("type") as string;

        await db.file.create({
          data: {
            name: file.name,
            key: params.Key,
            size: file.size,
            url: response.Location ?? "",
            etag: response.ETag ?? "",
            type,
            user: {
              connect: {
                id: session.user.id,
              },
            },
          },
        });
      } catch (error) {
        logger.error("Error uploading file", { error });
        controller.enqueue(encoder.encode(`data: {"error": "${error instanceof Error ? error.message : "Unknown error"}"}\n\n`));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
