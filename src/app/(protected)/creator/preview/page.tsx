import { Library } from "@/components/library";
import { validateSession } from "@/lib/auth";
import { fetchAll } from "@/lib/items";
import { PledgeData } from "@/schemas/UserPatreon";
import { db } from "@/server/db";

export default async function Preview() {
  const session = await validateSession();

  if (!session.user.creatorCampaignId) return null;
  const items = await fetchAll(session.user.creatorCampaignId);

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

  return <Library items={[...items]} campaign={campaignObject} preview breadcrumbItems={[{ label: "Preview", href: "" }]} createLink="/creator/items/create" />;
}
