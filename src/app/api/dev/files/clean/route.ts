import { env } from "@/env";
import { s3 } from "@/server/s3";
import { type ListObjectsV2CommandInput } from "@aws-sdk/client-s3";
import { NextResponse } from "next/server";

// TODO REMOVE FOR PRODUCTION
export async function POST() {
  try {
    let isTruncated = true;
    let continuationToken = null;

    while (isTruncated) {
      // List objects in the bucket
      const listParams: ListObjectsV2CommandInput = { Bucket: env.S3_BUCKET, ContinuationToken: continuationToken ?? undefined };
      const listedObjects = await s3.listObjectsV2(listParams);

      if (!listedObjects.Contents?.length) break; // No files to delete

      // Delete files in batches (max 1000 per request)
      const deleteParams = {
        Bucket: env.S3_BUCKET,
        Delete: {
          Objects: listedObjects.Contents.map(({ Key }) => ({ Key })),
          Quiet: false,
        },
      };

      await s3.deleteObjects(deleteParams);

      isTruncated = !!listedObjects.IsTruncated;
      continuationToken = listedObjects.NextContinuationToken;
    }

    return new NextResponse(JSON.stringify({ success: true }));
  } catch (error) {
    console.error("Error deleting S3 files:", error);
    return new NextResponse(JSON.stringify({ error: "Error deleting S3 files." }), { status: 500 });
  }
}
