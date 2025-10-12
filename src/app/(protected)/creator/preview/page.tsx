import { Library } from "@/components/library";
import { validateSession } from "@/lib/auth";
import { fetchCollectionsForLibrary } from "@/lib/library-collections";
import { PledgeData } from "@/schemas/UserPatreon";
import { db } from "@/server/db";

export default async function Preview() {
  const session = await validateSession();

  if (!session.user.creatorCampaignId) return null;
  const ITEMS_PER_PAGE = 15;

  const items = await db.item.findMany({
    where: {
      campaign: session.user.creatorCampaignId,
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

  const campaign = await db.campaign.findFirst({
    where: {
      patreonId: session.user.creatorCampaignId,
    },
    select: {
      image: true,
      name: true,
      url: true,
    },
  });

  const campaignObject: PledgeData = {
    campaign: {
      image: campaign?.image || "",
      name: campaign?.name || "",
      url: campaign?.url || "",
    },
    tier: {
      name: "Tier Preview",
    },
  } as PledgeData;

  const collections = await fetchCollectionsForLibrary({ patreonId: session.user.creatorCampaignId });

  return (
    <Library
      items={items.map((item) => ({ ...item, rewardAccessible: item.isReward }))}
      collections={collections}
      campaign={campaignObject}
      preview
      breadcrumbItems={[{ label: "Preview", href: "" }]}
      createLink="/creator/items/create"
      loadContext={{ type: "creator", campaignId: session.user.creatorCampaignId }}
    />
  );
}
