import { Library } from "@/components/library";
import { pledgeConditionsDB } from "@/data/permissions";
import { validateSession } from "@/lib/auth";
import { calculateRewardMonth, loadUser, parseMyUserPledges } from "@/lib/patreon";
import { months } from "@/schemas/CreateItemSchema";
import { db } from "@/server/db";
import { type File, type Item } from "@prisma/client";
import { redirect } from "next/navigation";

export default async function PledgeCampaign({ params, searchParams }: Readonly<{ params: Promise<{ patreon: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }>) {
  const { patreon } = await params;
  const { campaign } = await searchParams;

  const session = await validateSession();

  if (typeof campaign !== "string") {
    redirect("/");
  }

  if (!session.accessToken) return null;

  const userData = await loadUser(session.accessToken);
  const parsedData = parseMyUserPledges(userData?.data.relationships.pledges?.data, userData.included);

  if (!parsedData[campaign]?.pledge.startDate) {
    redirect("/");
  }

  const rewardDate = calculateRewardMonth(new Date(parsedData[campaign]?.pledge.startDate));

  let itemsRoyalties: (Item & { files: File[] })[] = [];
  if (rewardDate) {
    const rewardMonthIndex = months.indexOf(rewardDate.month.toLowerCase() as (typeof months)[number]);

    itemsRoyalties = await db.item.findMany({
      where: {
        campaign: campaign,
        status: "published",
        OR: [
          {
            year: { gt: rewardDate.year },
          },
          {
            year: rewardDate.year,
            month: { gte: rewardMonthIndex },
          },
        ],
        startDate: {
          lt: parsedData[campaign]?.pledge.startDate,
        },
        rewardTier: {
          has: parsedData[campaign]?.tier.id,
        },
      },
      orderBy: [
        {
          year: "asc",
        },
        {
          month: "asc",
        },
      ],
      include: {
        files: true,
      },
    });
  }

  const items = await db.item.findMany({
    where: {
      tier: {
        has: parsedData[campaign]?.tier.id,
      },
      campaign: campaign,
      OR: pledgeConditionsDB(parsedData[campaign]?.pledge.startDate),
    },
    orderBy: [
      {
        year: "asc",
      },
      {
        month: "asc",
      },
    ],
    include: {
      files: {
        orderBy: { order: "asc" },
      },
    },
  });

  const filteredRoyalties = itemsRoyalties.filter((item) => !items.some((i) => i.id === item.id));

  return <Library id={patreon} items={items} royalties={filteredRoyalties} />;
}
