import { isItemPermittedForUser } from "@/data/permissions";
import { env } from "@/env";
import { extractAllowedCampaigns } from "@/lib/utils";
import { auth, signIn } from "@/server/auth";
import { authConfig } from "@/server/auth/config";
import { db } from "@/server/db";
import { s3 } from "@/server/s3";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { type NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session) {
    await signIn(authConfig.providers[0]?.id, { redirectTo: request.url ?? "" });
    return NextResponse.next();
  }

  const fileKey = decodeURIComponent(request.nextUrl.pathname.replace("/api/files/", ""));

  const fileInfo = await db.file.findFirst({
    select: { item: true, userId: true },
    where: { key: fileKey },
  });

  if (!fileInfo?.item) {
    return NextResponse.redirect(new URL("/not-found", request.url));
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
  });

  const fileOwner = await db.account.findFirst({
    where: {
      userId: fileInfo.userId,
    },
    select: {
      providerAccountId: true,
    },
  });

  if (!user) {
    return NextResponse.redirect(new URL("/forbidden", request.url));
  }

  const allowedCampaigns = extractAllowedCampaigns(user);
  const isUserAllowed = fileOwner?.providerAccountId && allowedCampaigns.some((c) => c.providerAccoundId === fileOwner.providerAccountId) ? true : await isItemPermittedForUser(fileInfo.item, session);

  if (!isUserAllowed) {
    return NextResponse.redirect(new URL("/forbidden", request.url));
  }

  // Signed URL for file
  const signedUrl = await getSignedUrl(
    s3,
    new GetObjectCommand({
      Bucket: env.S3_BUCKET,
      Key: fileKey,
    }),
    { expiresIn: 60 }, // short-lived, doesn't matter
  );

  // Redirect to S3 file
  return NextResponse.redirect(signedUrl);
}
