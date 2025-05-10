import { Library } from "@/components/library";
import { pledgeConditionsDB } from "@/data/permissions";
import { validateSession } from "@/lib/auth";
import { calculateRewardMonth, loadUser, parseMyUserPledges } from "@/lib/patreon";
import { months } from "@/schemas/CreateItemSchema";
import { db } from "@/server/db";
import { type File, type Item } from "@prisma/client";
import { redirect } from "next/navigation";

export default async function PledgeCampaign({ params }: Readonly<{ params: Promise<{ patreon: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }>) {
  const { patreon } = await params;

  const session = await validateSession();

  if (!session.accessToken) return null;

  const userData = await loadUser(session.accessToken);
  const parsedData = parseMyUserPledges(userData?.data.relationships.pledges?.data, userData.included);

  const campaign = Object.values(parsedData).find((campaign) => campaign.campaign.name.toLocaleLowerCase() === patreon.replaceAll("-", " "));

  if (!campaign) {
    redirect("/");
  }

  const rewardDate = calculateRewardMonth(new Date(campaign?.pledge.startDate));

  let itemsRoyalties: (Item & { files: File[] })[] = [];
  if (rewardDate) {
    const rewardMonthIndex = months.indexOf(rewardDate.month.toLowerCase() as (typeof months)[number]);

    itemsRoyalties = await db.item.findMany({
      where: {
        campaign: campaign.campaign.id,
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
          lt: campaign?.pledge.startDate,
        },
        rewardTier: {
          has: campaign?.tier.id,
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
        has: campaign?.tier.id,
      },
      campaign: campaign.campaign.id,
      OR: pledgeConditionsDB(campaign?.pledge.startDate),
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
