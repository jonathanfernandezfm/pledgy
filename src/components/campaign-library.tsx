import { Library } from "@/components/library";
import { LibraryCarrousel } from "@/components/library-carrousel";
import { fetchAccessibleItems } from "@/lib/items";
import { type PledgeData } from "@/schemas/UserPatreon";

export async function CampaignLibrary({ campaign, type, limit }: { campaign?: PledgeData; type: "library" | "carrousel"; limit?: number }) {
  if (!campaign) return null;
  if (!campaign.pledge.startDate) return null;

  const items = await fetchAccessibleItems(campaign, { limit });

  if (type === "library") {
    return <Library items={items} campaign={campaign} />;
  }

  if (type === "carrousel") {
    return <LibraryCarrousel items={items} campaign={campaign} />;
  }
}
