import { Library } from "@/components/library";
import { LibraryCarrousel } from "@/components/library-carrousel";
import { fetchItems, fetchLoyalties } from "@/lib/items";
import { type PledgeData } from "@/schemas/UserPatreon";

export async function CampaignLibrary({ campaign, type, limit }: { campaign?: PledgeData; type: "library" | "carrousel"; limit?: number }) {
  if (!campaign) return null;
  if (!campaign.pledge.startDate) return null;

  const itemsLoyalties = await fetchLoyalties(campaign, limit);
  const items = await fetchItems(campaign, limit);
  const uniqueLoyalties = itemsLoyalties.filter((item) => !items.some((i) => i.id === item.id)).map((f) => ({ ...f, reward: true }));

  if (type === "library") {
    return <Library items={[...uniqueLoyalties, ...items]} campaign={campaign} />;
  }

  if (type === "carrousel") {
    return <LibraryCarrousel items={[...uniqueLoyalties, ...items]} campaign={campaign} />;
  }
}
