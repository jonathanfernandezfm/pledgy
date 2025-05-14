import { Library } from "@/components/library";
import { Badge } from "@/components/ui/badge";
import { pledgeConditionsDB } from "@/data/permissions";
import { validateSession } from "@/lib/auth";
import { calculateRewardMonth, loadCampaignAllowedBySlug, loadCurrentUser, parseCurrentUserPledges } from "@/lib/patreon";
import { type CampaignParsed } from "@/schemas/Campaign";
import { months } from "@/schemas/CreateItemSchema";
import { db } from "@/server/db";
import { type File, type Item } from "@prisma/client";
import { SquareArrowOutUpRight } from "lucide-react";
import Image from "next/image";
import { redirect } from "next/navigation";

export default async function PledgeCampaign({ params }: Readonly<{ params: Promise<{ patreon: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }>) {
  const { patreon } = await params;

  const session = await validateSession();

  if (!session.accessToken) return null;

  const user = await db.user.findFirst({
    where: {
      id: session.user.id,
    },
  });

  // IF USER HAS SPECIAL ACCESS TO CAMPAIGN
  if (user?.allowedCampaigns.length) {
    const allowedCampaign = (await loadCampaignAllowedBySlug(session.accessToken, user, patreon)) as CampaignParsed;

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
        <>
          <div className="mb-6">
            <h1 className="flex items-center gap-4 text-2xl font-bold">
              <a href={allowedCampaign.url} className="flex items-center gap-2" target="_blank" rel="noopener noreferrer">
                <Image src={allowedCampaign.image} width={64} height={64} alt="Campaign logo" className="rounded-md" />
                <div>
                  <div className="flex items-center gap-2">
                    {allowedCampaign.name}
                    <SquareArrowOutUpRight size={14} />
                  </div>
                  <Badge className="bg-amber-400">Special access</Badge>
                </div>
              </a>
            </h1>
          </div>
          <Library id={patreon} items={items} royalties={[]} />
        </>
      );
    }
  }

  // IF USER HAS NO SPECIAL ACCESS TO CAMPAIGN
  const userData = await loadCurrentUser(session.accessToken);
  const parsedData = parseCurrentUserPledges(userData?.data.relationships.pledges?.data, userData.included);

  const campaign = Object.values(parsedData)?.find((campaign) => campaign.campaign.name.toLocaleLowerCase() === patreon.replaceAll("-", " "));

  if (!campaign) {
    redirect("/home");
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
  });

  const nonRepeatedRoyalties = itemsRoyalties.filter((item) => !items.some((i) => i.id === item.id));

  return (
    <>
      <div className="mb-6">
        <h1 className="flex items-center gap-4 text-2xl font-bold">
          <a href={campaign.campaign.url} className="flex items-center gap-2" target="_blank" rel="noopener noreferrer">
            <Image src={campaign.campaign.image} width={64} height={64} alt="Campaign logo" className="rounded-md" />
            <div>
              <div className="flex items-center gap-2">
                {campaign.campaign.name}
                <SquareArrowOutUpRight size={14} />
              </div>
              <Badge>{campaign.tier.name}</Badge>
            </div>
          </a>
        </h1>
      </div>
      <Library id={patreon} items={items} royalties={nonRepeatedRoyalties} />
    </>
  );
}
