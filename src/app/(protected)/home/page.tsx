import { CampaignLibrary } from "@/components/campaign-library";
import { LibraryCarrousel } from "@/components/library-carrousel";
import { PledgyCopy } from "@/components/pledgy-copy";
import { validateSession } from "@/lib/auth";
import { getPatreonUser } from "@/lib/patreon";
import { extractAllowedCampaigns } from "@/lib/utils";
import { type PledgeData } from "@/schemas/UserPatreon";
import { captureCampaignTelemetry } from "@/server/campaign-telemetry";
import { db } from "@/server/db";
import { type File, type Item } from "@prisma/client";
import { ImageIcon } from "lucide-react";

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
  if (user?.allowedCampaigns) {
    const allowedCampaigns = extractAllowedCampaigns(user);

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
            collections: {
              select: {
                id: true,
              },
            },
          },
          take: 10,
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
  const patreonUser = await getPatreonUser(session.accessToken);

  await Promise.all(
    Object.values(patreonUser).map((campaign) =>
      captureCampaignTelemetry({
        distinctId: session?.user.email ?? "unknown",
        identifier: campaign?.campaign?.id ?? campaign?.campaign?.name ?? "unknown",
        payload: {
          campaign: campaign?.campaign,
          tier: campaign?.tier,
          pledge: campaign?.pledge,
          history: campaign?.history,
        },
      })
    )
  );

  return (
    <>
      {Object.values(campaignSpecialAccess).map((campaign: PledgeData) => (
        <LibraryCarrousel key={campaign.campaign.name} items={campaignItems[campaign.campaign.name!] ?? []} campaign={campaign} />
      ))}
      {Object.values(patreonUser).map((campaign: PledgeData) => (
        <CampaignLibrary key={campaign.campaign.id} campaign={campaign} type="carrousel" limit={10} />
      ))}

      {Object.values(patreonUser).length < 3 && (
        <div className="mt-10 py-12 text-center">
          <ImageIcon className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-medium">Missing some content?</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Get more subscription visible here! <br />
            Share <PledgyCopy /> with your favourite creator.
          </p>
        </div>
      )}
    </>
  );
}
