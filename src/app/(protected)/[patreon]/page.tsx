import { CampaignLibrary } from "@/components/campaign-library";
import { Library } from "@/components/library";
import { validateSession } from "@/lib/auth";
import { fetchCollectionsForLibrary } from "@/lib/library-collections";
import { getPatreonUser } from "@/lib/patreon";
import { extractAllowedCampaigns } from "@/lib/utils";
import { type PledgeData } from "@/schemas/UserPatreon";
import { captureCampaignTelemetry } from "@/server/campaign-telemetry";
import { db } from "@/server/db";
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
  if (user?.allowedCampaigns) {
    const campaigns = extractAllowedCampaigns(user);
    const allowedCampaign = campaigns.find((c) => c.name.toLocaleLowerCase() === patreon.replaceAll("-", " ") || c.creation_name.toLocaleLowerCase() === patreon.replaceAll("-", " "));

    if (allowedCampaign) {
      const ITEMS_PER_PAGE = 15;
      const items = await db.item.findMany({
        where: {
          campaign: allowedCampaign.id,
          status: "published",
        },
        orderBy: [
          { year: "desc" },
          { month: "desc" },
          { startDate: "desc" },
        ],
        include: {
          files: {
            orderBy: { order: "asc" },
          },
          collections: {
            select: {
              id: true,
            },
          },
        },
        take: ITEMS_PER_PAGE,
      });

      const collections = await fetchCollectionsForLibrary({ patreonId: allowedCampaign.id, campaignId: allowedCampaign.id });

      return (
        <Library
          items={items.map((item) => ({ ...item, rewardAccessible: item.isReward }))}
          collections={collections}
          campaign={
            {
              campaign: {
                image: allowedCampaign.image,
                name: allowedCampaign.name,
                url: allowedCampaign.url,
              },
              tier: {
                name: "Special Access",
              },
            } as PledgeData
          }
          loadContext={{ type: "creator", campaignId: allowedCampaign.id }}
        />
      );
    }
  }

  // IF USER HAS NO SPECIAL ACCESS TO CAMPAIGN
  const patreonUser = await getPatreonUser(session.accessToken);
  const campaign = Object.values(patreonUser)?.find((d) => d.campaign.name?.toLocaleLowerCase() === patreon.replaceAll("-", " "));

  if (!patreonUser) {
    redirect("/home");
  }

  await captureCampaignTelemetry({
    distinctId: session?.user.email ?? "unknown",
    identifier: campaign?.campaign?.id ?? patreon,
    payload: {
      campaign: campaign?.campaign,
      tier: campaign?.tier,
      pledge: campaign?.pledge,
      history: campaign?.history,
    },
  });

  return <CampaignLibrary campaign={campaign} type="library" />;
}
