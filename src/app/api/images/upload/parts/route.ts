// app/api/upload/part/route.ts
import { NextResponse } from "next/server";
import { s3 } from "@/server/s3";
import { UploadPartCommand } from "@aws-sdk/client-s3";
import { auth } from "@/server/auth";
import { env } from "@/env";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Expect: { uploadId, key, partNumber, chunk } where chunk is binary
  const uploadId = req.headers.get("x-upload-id");
  const key = req.headers.get("x-upload-key");
  const partNumber = Number(req.headers.get("x-part-number"));

  if (!uploadId || !key || !partNumber) {
    return NextResponse.json({ error: "Missing parameters" }, { status: 400 });
  }

  const body = Buffer.from(await req.arrayBuffer());

  const command = new UploadPartCommand({
    Bucket: env.S3_BUCKET_IMAGES,
    Key: key,
    PartNumber: partNumber,
    UploadId: uploadId,
    Body: body,
  });

  const response = await s3.send(command);

  return NextResponse.json({
    ETag: response.ETag,
    PartNumber: partNumber,
  });
}
