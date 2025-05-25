import { Library } from "@/components/library";
import { LibraryCarrousel } from "@/components/library-carrousel";
import { pledgeConditionsDB } from "@/data/permissions";
import { validateSession } from "@/lib/auth";
import { calculateRewardMonth, loadCampaignAllowedBySlug, loadCurrentUser, parseCurrentUserPledges } from "@/lib/patreon";
import { type CampaignParsed } from "@/schemas/Campaign";
import { months } from "@/schemas/CreateItemSchema";
import { type PledgeData } from "@/schemas/UserPatreon";
import { db } from "@/server/db";
import { type File, type Item } from "@prisma/client";
import { redirect } from "next/navigation";

export async function CampaignLibrary({ campaign, patreon, type, limit }: { campaign: PledgeData; patreon: string; type: "library" | "carrousel"; limit?: number }) {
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
      take: limit,
    });
  }

  const items = await db.item.findMany({
    where: {
      tier: {
        has: campaign?.tier.id,
      },
      campaign: campaign.campaign.id,
      status: "published",
      OR: pledgeConditionsDB(campaign?.pledge.startDate),
    },
    orderBy: [
      {
        year: "desc",
      },
      {
        month: "desc",
      },
      {
        startDate: "desc",
      },
    ],
    include: {
      files: {
        orderBy: { order: "asc" },
      },
    },
    take: limit,
  });

  const nonRepeatedRoyalties = itemsRoyalties.filter((item) => !items.some((i) => i.id === item.id));

  if (type === "library") {
    return <Library items={items} royalties={nonRepeatedRoyalties} campaign={campaign} />;
  }

  if (type === "carrousel") {
    return <LibraryCarrousel items={items} royalties={nonRepeatedRoyalties} campaign={campaign} />;
  }
}

export default async function PledgeCampaign({ params }: Readonly<{ params: Promise<{ patreon: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }>) {
  const { patreon } = await params;

  const session = await validateSession();

  if (!session.accessToken) return null;

  const user = await db.user.findFirst({
    where: {
      id: session.user.id,
    },
  });

  console.log(user);

  // IF USER HAS SPECIAL ACCESS TO CAMPAIGN
  if (user?.allowedCampaigns.length) {
    const allowedCampaign = (await loadCampaignAllowedBySlug(session.accessToken, user, patreon)) as CampaignParsed;

    console.log(allowedCampaign);
    if (allowedCampaign) {
      const items = await db.item.findMany({
        where: {
          campaign: allowedCampaign.id,
          status: "published",
        },
        orderBy: [
          {
            year: "desc",
          },
          {
            month: "desc",
          },
          {
            startDate: "desc",
          },
        ],
        include: {
          files: {
            orderBy: { order: "asc" },
          },
        },
      });

      return (
        <Library
          items={items}
          royalties={[]}
          campaign={{
            campaign: {
              image: allowedCampaign.image,
              name: allowedCampaign.name,
              url: allowedCampaign.url,
            },
            tier: {
              name: "Special Access",
            },
          }}
        />
      );
    }
  }

  // IF USER HAS NO SPECIAL ACCESS TO CAMPAIGN
  const userData = await loadCurrentUser(session.accessToken);
  console.log(userData);
  const parsedData = parseCurrentUserPledges(userData?.data.relationships.pledges?.data, userData.included);

  console.log(parsedData);
  const campaign = Object.values(parsedData)?.find((campaign) => campaign.campaign.name.toLocaleLowerCase() === patreon.replaceAll("-", " "));
  console.log(campaign);

  if (!campaign) {
    redirect("/home");
  }

  return <CampaignLibrary campaign={campaign} patreon={patreon} type="library" />;
}
