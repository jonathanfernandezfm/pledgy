import { env } from "@/env";
import { auth } from "@/server/auth";
import { s3 } from "@/server/s3";
import { CreateMultipartUploadCommand } from "@aws-sdk/client-s3";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
  }

  const { fileName, contentType, itemId } = await req.json();

  const key = `${session.user.id}/${itemId ?? "temp"}/${fileName}`;

  const uploadParams = {
    Bucket: env.S3_BUCKET,
    Key: key,
    ContentType: contentType,
  };

  const command = new CreateMultipartUploadCommand(uploadParams);
  const response = await s3.send(command);
  const uploadId = response.UploadId;

  return NextResponse.json({ uploadId, key });
}
