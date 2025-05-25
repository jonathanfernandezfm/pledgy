import { ItemDetails } from "@/components/item-details";
import { pledgeConditionsDB } from "@/data/permissions";
import { validateSession } from "@/lib/auth";
import { calculateRewardMonth, loadCurrentUser, parseCurrentUserPledges } from "@/lib/patreon";
import { extractAllowedCampaigns } from "@/lib/utils";
import { months } from "@/schemas/CreateItemSchema";
import { db } from "@/server/db";
import { redirect } from "next/navigation";

export default async function ItemPage({ params }: { params: Promise<{ itemId: string; patreon: string }> }) {
  const { itemId, patreon } = await params;

  const session = await validateSession();

  const user = await db.user.findFirst({
    where: {
      id: session.user.id,
    },
  });

  // IF USER HAS SPECIAL ACCESS TO CAMPAIGN
  if (user?.allowedCampaigns) {
    const campaigns = extractAllowedCampaigns(user);
    const allowedCampaign = campaigns.find((c) => c.name.toLocaleLowerCase() === patreon.replaceAll("-", " ") || c.creation_name.toLocaleLowerCase() === patreon.replaceAll("-", " "));

    if (allowedCampaign) {
      const item = await db.item.findUnique({
        where: {
          id: itemId,
          campaign: allowedCampaign.id,
          status: "published",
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

      return <div className="mt-2">{<ItemDetails item={item} />}</div>;
    }
  }

  // IF USER HAS NO SPECIAL ACCESS TO CAMPAIGN
  const userData = await loadCurrentUser(session.accessToken);
  const parsedData = parseCurrentUserPledges(userData?.data.relationships.pledges?.data, userData.included);

  const campaign = Object.values(parsedData).find((campaign) => campaign.campaign.name.toLocaleLowerCase() === patreon.replaceAll("-", " "));

  if (!campaign) {
    redirect("/");
  }

  const rewardDate = calculateRewardMonth(new Date(campaign?.pledge.startDate));

  let extraConditionsOR: any = [];
  if (rewardDate) {
    const rewardMonthIndex = months.indexOf(rewardDate.month.toLowerCase() as (typeof months)[number]) + 1;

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
      status: "published",
      campaign: campaign.campaign.id,
      OR: [
        {
          OR: pledgeConditionsDB(campaign?.pledge.startDate),
        },
        {
          OR: extraConditionsOR,
          startDate: {
            lt: campaign?.pledge.startDate,
          },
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

  return <div className="mt-2">{<ItemDetails item={item} />}</div>;
}
