import { Library } from "@/components/library";
import { LibraryCarrousel } from "@/components/library-carrousel";
import { fetchAccessibleItems } from "@/lib/items";
import { type PledgeData } from "@/schemas/UserPatreon";

const PAGE_SIZE = 15;

export async function CampaignLibrary({ campaign, type, limit }: { campaign?: PledgeData; type: "library" | "carrousel"; limit?: number }) {
  if (!campaign) return null;
  if (!campaign.pledge.startDate) return null;

  const items = await fetchAccessibleItems(campaign, {
    limit: limit ?? (type === "library" ? PAGE_SIZE : undefined),
  });

  if (type === "library") {
    const campaignSlug = campaign.campaign.name?.toLocaleLowerCase().replaceAll(" ", "-") ?? "";
    return <Library items={items} campaign={campaign} loadContext={{ type: "patron", campaignSlug }} />;
  }

  if (type === "carrousel") {
    return <LibraryCarrousel items={items} campaign={campaign} />;
  }
}
