import { env } from "@/env";
import { loadUser, parseMyUserPledges } from "@/lib/patreon";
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
    await signIn(authConfig.providers[0]?.id, {
      redirectTo: request.url ?? "",
    });
    return NextResponse.next();
  }
  const imageUrl = request.nextUrl.pathname.replace("/api/images/", "");

  const fileInfo = await db.file.findFirst({
    select: {
      item: true,
      userId: true,
    },
    where: {
      key: decodeURI(imageUrl),
    },
  });

  console.log(imageUrl, fileInfo, session.user.id);
  if (fileInfo?.userId !== session.user.id) {
    // If campaign is not assigned to Item.
    console.log(fileInfo);
    if (!fileInfo?.item?.campaign) {
      return NextResponse.json({ error: "Not Found", status: 404 }, { status: 404 });
    }

    const userData = await loadUser(session.accessToken);
    const parsedData = parseMyUserPledges(userData?.data.relationships.pledges?.data, userData.included);

    const campaignCreator = await db.account.findFirst({
      where: {
        providerAccountId: parsedData[fileInfo.item.campaign]?.campaign.creatorId,
      },
    });

    // If the user is not a creator of the campaign, return 404
    if (!campaignCreator) {
      return NextResponse.json({ error: "Not Found", status: 404 }, { status: 404 });
    }

    if (!parsedData[fileInfo.item.campaign]?.pledge.startDate) {
      return NextResponse.json({ error: "Not Found", status: 404 }, { status: 404 });
    }

    const pledgeParsed = parsedData[fileInfo.item.campaign];
    if (!pledgeParsed) {
      return NextResponse.json({ error: "Not Found", status: 404 }, { status: 404 });
    }

    const pledgeStartDate = new Date(pledgeParsed.pledge.startDate);

    console.log(pledgeStartDate, fileInfo.item.startDate, fileInfo.item.endDate);
    if (
      !(pledgeStartDate.getTime() > fileInfo.item.startDate.getTime()) &&
      !(fileInfo.item.startDate.getTime() <= pledgeStartDate.getTime() && fileInfo.item.endDate.getDate() >= pledgeStartDate.getTime())
    ) {
      console.log("test");
      return NextResponse.redirect(new URL("/forbidden", request.url));
    }
  }

  const command = new GetObjectCommand({ Bucket: env.S3_BUCKET, Key: decodeURI(imageUrl) });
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
