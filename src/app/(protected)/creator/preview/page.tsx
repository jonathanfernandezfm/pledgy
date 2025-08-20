import { Breadcrumb } from "@/components/breadcrum";
import { Library } from "@/components/library";
import { CreatorItemsList } from "@/components/tables/creator-items-list";
import { Button } from "@/components/ui/button";
import { validateSession } from "@/lib/auth";
import { fetchAll, fetchItems } from "@/lib/items";
import { PledgeData } from "@/schemas/UserPatreon";
import { db } from "@/server/db";
import { Plus } from "lucide-react";
import Link from "next/link";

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

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <Breadcrumb items={[{ label: "Preview", href: "" }]} />
        <Button asChild size="sm">
          <Link href="/creator/items/create">
            <Plus className="mr-2 h-4 w-4" />
            Create Item
          </Link>
        </Button>
      </div>
      <Library items={[...items]} campaign={campaignObject} preview={true} />
    </div>
  );
}
