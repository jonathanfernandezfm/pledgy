import { CampaignLibrary } from "@/app/(protected)/[patreon]/page";
import { validateSession } from "@/lib/auth";
import { loadCurrentUser, parseCurrentUserPledges } from "@/lib/patreon";
import { type PledgeData } from "@/schemas/UserPatreon";

export default async function Home() {
  const session = await validateSession();

  if (!session.accessToken) return null;

  // const user = await db.user.findFirst({
  //   where: {
  //     id: session.user.id,
  //   },
  // });

  // IF USER HAS SPECIAL ACCESS TO CAMPAIGN
  // if (user?.allowedCampaigns.length) {
  //   const allowedCampaign = (await loadCampaignAllowedBySlug(session.accessToken, user, patreon)) as CampaignParsed;

  //   if (allowedCampaign) {
  //     const items = await db.item.findMany({
  //       where: {
  //         campaign: allowedCampaign.id,
  //         status: "published",
  //       },
  //       orderBy: [
  //         {
  //           year: "desc",
  //         },
  //         {
  //           month: "desc",
  //         },
  //         {
  //           startDate: "desc",
  //         },
  //       ],
  //       include: {
  //         files: {
  //           orderBy: { order: "asc" },
  //         },
  //       },
  //     });

  //     return (
  //       <Library
  //         id={patreon}
  //         items={items}
  //         royalties={[]}
  //         campaign={{
  //           campaign: {
  //             image: allowedCampaign.image,
  //             name: allowedCampaign.name,
  //             url: allowedCampaign.url,
  //           },
  //           tier: {
  //             name: "Special Access",
  //           },
  //         }}
  //       />
  //     );
  //   }
  // }

  // IF USER HAS NO SPECIAL ACCESS TO CAMPAIGN
  const userData = await loadCurrentUser(session.accessToken);
  const campaigns = parseCurrentUserPledges(userData?.data.relationships.pledges?.data, userData.included);

  return (
    <>
      {Object.values(campaigns).map((campaign: PledgeData) => (
        <CampaignLibrary key={campaign.campaign.id} campaign={campaign} patreon={campaign.campaign.name} type="carrousel" />
      ))}
      {Object.values(campaigns).map((campaign: PledgeData) => (
        <CampaignLibrary key={campaign.campaign.id} campaign={campaign} patreon={campaign.campaign.name} type="carrousel" />
      ))}
    </>
  );
}
