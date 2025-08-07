import { type PatreonResponse } from "@/schemas/PatreonResponse";
import { type UserPatreon } from "@/schemas/UserPatreon";
import { auth } from "@/server/auth";
import { db } from "@/server/db";

export const upsertCampaign = async (data: PatreonResponse<UserPatreon>) => {
  const session = await auth();

  if (!session?.user) {
    throw new Error("User not authenticated");
  }

  const campaignId = data?.data?.relationships?.campaign?.data.id;

  if (!campaignId) {
    return;
  }

  const existingCampaign = await db.campaign.findFirst({
    where: { patreonId: campaignId },
  });

  const campaign = data.included.find((item) => item.type === "campaign" && item.id === campaignId);

  if (existingCampaign) {
    return await db.campaign.update({
      where: { id: existingCampaign.id },
      data: {
        patreonId: campaign.id,
        name: campaign.attributes.name,
        description: campaign.attributes.creation_name,
        image: campaign.attributes.avatar_photo_image_urls.default,
        url: campaign.attributes.url,
        user: {
          connect: {
            id: session.user.id,
          },
        },
      },
    });
  } else {
    return await db.campaign.create({
      data: {
        patreonId: campaign.id,
        name: campaign.attributes.name,
        description: campaign.attributes.creation_name,
        image: campaign.attributes.avatar_photo_image_urls.default,
        url: campaign.attributes.url,

        user: {
          connect: {
            id: session.user.id,
          },
        },
      },
    });
  }
};
