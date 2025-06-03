import { Library } from "@/components/library";
import { LibraryCarrousel } from "@/components/library-carrousel";
import { validateSession } from "@/lib/auth";
import { fetchAll, fetchItems, fetchRoyalties } from "@/lib/items";
import { getPatreonUser } from "@/lib/patreon";
import { extractAllowedCampaigns } from "@/lib/utils";
import { type PledgeData } from "@/schemas/UserPatreon";
import { db } from "@/server/db";
import { redirect } from "next/navigation";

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
      const items = await fetchAll(allowedCampaign.id);

      return (
        <Library
          items={items}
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
        />
      );
    }
  }

  // IF USER HAS NO SPECIAL ACCESS TO CAMPAIGN
  const patreonUser = await getPatreonUser(session.accessToken);
  const campaign = Object.values(patreonUser)?.find((d) => d.campaign.name?.toLocaleLowerCase() === patreon.replaceAll("-", " "));

  console.log("TEST CAMPAIGN", campaign);
  if (!patreonUser) {
    redirect("/home");
  }
  console.log("TEST CAMPAIGN", patreonUser);

  return <CampaignLibrary campaign={campaign} type="library" />;
}
