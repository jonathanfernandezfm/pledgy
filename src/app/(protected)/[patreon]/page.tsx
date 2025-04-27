import { Library } from "@/components/library";
import { pledgeConditionsDB } from "@/data/permissions";
import { calculateRewardMonth, loadUser, parseMyUserPledges } from "@/lib/patreon";
import { months } from "@/schemas/CreateItemSchema";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { redirect } from "next/navigation";

export default async function PledgeCampaign({ params, searchParams }: Readonly<{ params: Promise<{ patreon: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }>) {
  const { patreon } = await params;
  const { campaign } = await searchParams;

  const session = await auth();

  if (!session) {
    redirect("/");
  }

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

  let itemsRoyalties: any[] = [];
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
    include: {
      files: {
        orderBy: { order: "asc" },
      },
    },
  });

  return <Library id={patreon} items={items} royalties={itemsRoyalties} />;
}
