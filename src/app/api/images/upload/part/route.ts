import { env } from "@/env";
import { auth } from "@/server/auth";
import { s3 } from "@/server/s3";
import { CreateMultipartUploadCommand } from "@aws-sdk/client-s3";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  console.log("Session:", session);
  if (!session?.user?.id) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
  }

  const { fileName, contentType } = await req.json();

  console.log("File Name:", fileName);
  const key = `${session.user.id}/${fileName}`;

  const uploadParams = {
    Bucket: env.S3_BUCKET_IMAGES,
    Key: key,
    ContentType: contentType,
  };

  console.log("Upload Params:", uploadParams);

  const command = new CreateMultipartUploadCommand(uploadParams);
  console.log("sending command to S3:", command);
  const response = await s3.send(command);
  console.log("S3 response:", response);
  const uploadId = response.UploadId;

  return NextResponse.json({ uploadId, key });
}
