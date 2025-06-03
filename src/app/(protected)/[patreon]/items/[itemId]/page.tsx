import { ItemDetails } from "@/components/item-details";
import { validateSession } from "@/lib/auth";
import { fetchItem } from "@/lib/items";
import { getPatreonUser } from "@/lib/patreon";
import { extractAllowedCampaigns } from "@/lib/utils";
import { db } from "@/server/db";
import { redirect } from "next/navigation";

export default async function ItemPage({ params }: { params: Promise<{ itemId: string; patreon: string }> }) {
  const { itemId, patreon } = await params;

  const session = await validateSession();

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
      const item = await db.item.findUnique({
        where: {
          id: itemId,
          campaign: allowedCampaign.id,
          status: "published",
        },
        include: {
          files: {
            orderBy: { order: "asc" },
          },
        },
      });

      if (!item) {
        redirect(`/${patreon}`);
      }

      return <div className="mt-2">{<ItemDetails item={item} />}</div>;
    }
  }

  // IF USER HAS NO SPECIAL ACCESS TO CAMPAIGN
  const patreonUser = await getPatreonUser(session.accessToken);
  const campaign = Object.values(patreonUser)?.find((d) => d.campaign.name?.toLocaleLowerCase() === patreon.replaceAll("-", " "));
  
  console.log("Test patreon User loading", patreonUser, campaign);

  if (!campaign) {
    redirect("/");
  }

  const item = await fetchItem(campaign, itemId);

  console.log("Loading item ", item);

  if (!item) {
    redirect(`/${patreon}`);
  }

  return <div className="mt-2">{<ItemDetails item={item} />}</div>;
}
