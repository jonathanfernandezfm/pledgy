import { env } from "@/env";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { s3 } from "@/server/s3";
import { CompleteMultipartUploadCommand } from "@aws-sdk/client-s3";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
  }

  const { fileName, fileSize, uploadId, parts, key, type } = await req.json();

  const completeParams = {
    Bucket: env.S3_BUCKET,
    Key: key,
    UploadId: uploadId,
    MultipartUpload: {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-call
      Parts: parts.map((part: any) => ({
        ETag: part.ETag,
        PartNumber: part.PartNumber,
      })),
    },
  };

  const command = new CompleteMultipartUploadCommand(completeParams);
  const response = await s3.send(command);

  await db.file.create({
    data: {
      name: fileName,
      key: key,
      size: fileSize,
      url: `https://${env.S3_BUCKET}.${env.S3_BUCKET_URL}/${key}`,
      etag: response.ETag ?? "",
      type,
      user: {
        connect: {
          id: session.user.id,
        },
      },
    },
  });

  return NextResponse.json({ url: response.Location, key: response.Key });
}
