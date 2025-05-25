import { CampaignLibrary } from "@/app/(protected)/[patreon]/page";
import { LibraryCarrousel } from "@/components/library-carrousel";
import { validateSession } from "@/lib/auth";
import { loadCampaignAllowedBySlug, loadCurrentUser, parseCurrentUserPledges } from "@/lib/patreon";
import { type CampaignParsed } from "@/schemas/Campaign";
import { type PledgeData } from "@/schemas/UserPatreon";
import { db } from "@/server/db";
import { type File, type Item } from "@prisma/client";

export default async function Home() {
  const session = await validateSession();

  if (!session.accessToken) return null;

  const user = await db.user.findFirst({
    where: {
      id: session.user.id,
    },
  });

  const campaignSpecialAccess = [] as PledgeData[];
  const campaignItems: Record<string, (Item & { files: File[] })[]> = {};
  // IF USER HAS SPECIAL ACCESS TO CAMPAIGN
  if (user?.allowedCampaigns.length) {
    const allowedCampaigns = (await loadCampaignAllowedBySlug(session.accessToken, user)) as CampaignParsed[];
    console.log("allowed CAMPAIGNS", allowedCampaigns);

    if (allowedCampaigns) {
      for (const campaign of allowedCampaigns) {
        const items = await db.item.findMany({
          where: {
            campaign: campaign.id,
            status: "published",
          },
          orderBy: [
            {
              year: "desc",
            },
            {
              month: "desc",
            },
            {
              startDate: "desc",
            },
          ],
          include: {
            files: {
              orderBy: { order: "asc" },
            },
          },
        });

        campaignSpecialAccess.push({
          campaign: {
            image: campaign.image,
            name: campaign.name,
            url: campaign.url,
          },
          tier: {
            name: "Special Access",
          },
        } as PledgeData);

        campaignItems[campaign.name] = items;
      }
    }
  }

  // IF USER HAS NO SPECIAL ACCESS TO CAMPAIGN
  const userData = await loadCurrentUser(session.accessToken);
  const campaigns = parseCurrentUserPledges(userData?.data.relationships.pledges?.data, userData.included);

  console.log(campaignSpecialAccess);
  return (
    <>
      {Object.values(campaignSpecialAccess).map((campaign: PledgeData) => (
        <LibraryCarrousel key={campaign.campaign.name} items={campaignItems[campaign.campaign.name]!} royalties={[]} campaign={campaign} />
      ))}
      {Object.values(campaigns).map((campaign: PledgeData) => (
        <CampaignLibrary key={campaign.campaign.id} campaign={campaign} patreon={campaign.campaign.name} type="carrousel" limit={6} />
      ))}
    </>
  );
}
