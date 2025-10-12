import { env } from "@/env";
import { addToStorage } from "@/lib/files";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { s3 } from "@/server/s3";
import { CompleteMultipartUploadCommand } from "@aws-sdk/client-s3";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
  }

  const user = await db.user.findUnique({
    where: {
      id: session.user.id,
    },
  });

  if (!user) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
  }

  const { fileName, fileSize, uploadId, parts, key, type, itemId, noSave } = await req.json();

  const completeParams = {
    Bucket: env.S3_BUCKET_IMAGES,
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

  const publicUrl = response.Location?.startsWith("http")
    ? response.Location
    : `https://${env.S3_BUCKET_IMAGES}.${env.S3_BUCKET_URL}/${key}`;

  if (noSave) {
    return NextResponse.json({ url: publicUrl, key: response.Key });
  }

  await db.file.create({
    data: {
      name: fileName,
      key: key,
      size: fileSize,
      url: publicUrl,
      etag: response.ETag ?? "",
      type,
      user: {
        connect: {
          id: session.user.id,
        },
      },
      item: {
        connect: {
          id: itemId,
        },
      },
    },
  });

  await db.item.update({
    where: {
      id: itemId,
    },
    data: {
      status: "draft",
    },
  });

  revalidatePath(`/creator/items/${itemId}`);

  if (fileSize !== 0) {
    const safeFileSize = Number(fileSize);
    await addToStorage(user, BigInt(safeFileSize), type === "files" ? 1 : 0, type === "images" ? 1 : 0);
  }

  return NextResponse.json({ url: response.Location, key: response.Key });
}
