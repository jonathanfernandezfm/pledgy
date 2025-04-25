import { isItemPermittedForUser } from "@/data/permissions";
import { env } from "@/env";
import { auth, signIn } from "@/server/auth";
import { authConfig } from "@/server/auth/config";
import { db } from "@/server/db";
import { logger } from "@/server/logger";
import { s3 } from "@/server/s3";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { type NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session) {
    await signIn(authConfig.providers[0]?.id, { redirectTo: request.url ?? "" });
    return NextResponse.next();
  }

  const imageKey = decodeURIComponent(request.nextUrl.pathname.replace("/api/images/", ""));

  const fileInfo = await db.file.findFirst({
    select: { item: true },
    where: { key: imageKey },
  });

  if (!fileInfo?.item) {
    return NextResponse.redirect(new URL("/not-found", request.url));
  }

  const isUserAllowed = await isItemPermittedForUser(fileInfo.item, session);

  if (!isUserAllowed) {
    return NextResponse.redirect(new URL("/forbidden", request.url));
  }

  const command = new GetObjectCommand({ Bucket: env.S3_BUCKET, Key: decodeURI(imageKey) });
  try {
    const { Body, ContentType } = await s3.send(command);

    return new NextResponse(Body?.transformToWebStream(), {
      status: 200,
      headers: {
        "Content-Type": ContentType ?? "application/octet-stream", // Auto-detect MIME type
        "Cache-Control": "public, max-age=31536000", // Optimize caching
      },
    });
  } catch (error) {
    logger.error("Error fetching image:", error);
    return NextResponse.json({ error: "Not Found", status: 404 }, { status: 404 });
  }
}
