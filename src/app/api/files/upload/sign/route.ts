import { env } from "@/env";
import { auth } from "@/server/auth";
import { s3 } from "@/server/s3";
import { UploadPartCommand, type UploadPartCommandInput } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { type NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
  }

  console.log(req.nextUrl.searchParams);
  const uploadId = req.nextUrl.searchParams.get("uploadId") ?? undefined;
  const partNumber = req.nextUrl.searchParams.get("partNumber");
  const key = req.nextUrl.searchParams.get("key") ?? undefined;

  const partParams: UploadPartCommandInput = {
    Bucket: env.S3_BUCKET,
    Key: key,
    PartNumber: Number(partNumber),
    UploadId: uploadId,
  };

  console.log("partParams", partParams);

  const command = new UploadPartCommand(partParams);
  const signedUrl = await getSignedUrl(s3, command, { expiresIn: 3600 }); // 1 hour expiry

  return NextResponse.json({ signedUrl });
}
