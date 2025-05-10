import { ItemDetails } from "@/components/item-details";
import { pledgeConditionsDB } from "@/data/permissions";
import { validateSession } from "@/lib/auth";
import { calculateRewardMonth, loadUser, parseMyUserPledges } from "@/lib/patreon";
import { months } from "@/schemas/CreateItemSchema";
import { db } from "@/server/db";
import { redirect } from "next/navigation";

export default async function ItemPage({ params }: { params: Promise<{ itemId: string; patreon: string }> }) {
  const { itemId, patreon } = await params;

  const session = await validateSession();

  const userData = await loadUser(session.accessToken);
  const parsedData = parseMyUserPledges(userData?.data.relationships.pledges?.data, userData.included);

  const campaign = Object.values(parsedData).find((campaign) => campaign.campaign.name.toLocaleLowerCase() === patreon.replaceAll("-", " "));

  if (!campaign) {
    redirect("/");
  }

  const rewardDate = calculateRewardMonth(new Date(campaign?.pledge.startDate));

  let extraConditionsOR: any = [];
  if (rewardDate) {
    const rewardMonthIndex = months.indexOf(rewardDate.month.toLowerCase() as (typeof months)[number]);

    extraConditionsOR = [
      {
        year: { gt: rewardDate.year },
      },
      {
        year: rewardDate.year,
        month: { gte: rewardMonthIndex },
      },
    ];
  }
  const item = await db.item.findUnique({
    where: {
      id: itemId,
      tier: {
        has: campaign?.tier.id,
      },
      campaign: campaign.campaign.id,
      AND: [
        {
          OR: [...pledgeConditionsDB(campaign?.pledge.startDate), ...extraConditionsOR],
        },
        {
          startDate: {
            lt: campaign?.pledge.startDate,
          },
        },
        {
          rewardTier: {
            has: campaign?.tier.id,
          },
        },
      ],
    },
    include: {
      files: {
        orderBy: { order: "asc" },
      },
    },
  });

  if (!item) {
    redirect(`/${patreon}`);
  }

  return (
    <div className="pt-0 sm:p-6">
      <div className="mt-6">{item && <ItemDetails item={item} />}</div>
    </div>
  );
}
