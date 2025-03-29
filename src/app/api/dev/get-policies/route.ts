import { env } from "@/env";
import { logger } from "@/server/logger";
import { s3 } from "@/server/s3";
import { NextResponse } from "next/server";

// TODO REMOVE FOR PRODUCTION
export async function GET() {
  const params = { Bucket: env.S3_BUCKET };
  try {
    const data = await s3.getBucketLifecycleConfiguration(params);
    logger.info("Current Lifecycle Rules:" + JSON.stringify(data, null, 2));
  } catch (error) {
    console.error("Error retrieving lifecycle rules:", error);
  }

  return new NextResponse(JSON.stringify({ success: true }));
}
