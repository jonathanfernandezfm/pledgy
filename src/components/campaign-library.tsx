import { Library } from "@/components/library";
import { LibraryCarrousel } from "@/components/library-carrousel";
import { fetchItems, fetchRoyalties } from "@/lib/items";
import { type PledgeData } from "@/schemas/UserPatreon";

export async function CampaignLibrary({ campaign, type, limit }: { campaign?: PledgeData; type: "library" | "carrousel"; limit?: number }) {
  if (!campaign) return null;
  if (!campaign.pledge.startDate) return null;

  const itemsRoyalties = await fetchRoyalties(campaign, limit);
  const items = await fetchItems(campaign, limit);
  const uniqueRoyalties = itemsRoyalties.filter((item) => !items.some((i) => i.id === item.id)).map((f) => ({ ...f, reward: true }));

  if (type === "library") {
    return <Library items={[...uniqueRoyalties, ...items]} campaign={campaign} />;
  }

  if (type === "carrousel") {
    return <LibraryCarrousel items={[...uniqueRoyalties, ...items]} campaign={campaign} />;
  }
}
