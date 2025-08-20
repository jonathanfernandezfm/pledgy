import { NextResponse } from "next/server";
import { s3 } from "@/server/s3";
import { CreateMultipartUploadCommand } from "@aws-sdk/client-s3";
import { auth } from "@/server/auth";
import { env } from "@/env";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { fileName, contentType, itemId } = await req.json();

  const command = new CreateMultipartUploadCommand({
    Bucket: env.S3_BUCKET,
    Key: `${session.user.id}/${itemId ?? "temp"}/${Date.now()}-${fileName}`,
    ContentType: contentType,
  });

  const response = await s3.send(command);

  return NextResponse.json({
    uploadId: response.UploadId,
    key: response.Key,
  });
}