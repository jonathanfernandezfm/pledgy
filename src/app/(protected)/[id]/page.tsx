import { Library } from "@/components/library";
import { loadUser, parseMyUserPledges } from "@/lib/patreon";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { redirect } from "next/navigation";

export default async function PledgeCampaign({ params, searchParams }: Readonly<{ params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }>) {
  const { id } = await params;
  const { campaign } = await searchParams;

  const session = await auth();

  if (!session) {
    redirect("/");
  }

  if (typeof campaign !== "string") {
    redirect("/");
  }

  if (!session.accessToken) return null;

  const userData = await loadUser(session.accessToken);
  const parsedData = parseMyUserPledges(userData?.data.relationships.pledges?.data, userData.included);

  const campaignCreator = await db.account.findFirst({
    where: {
      providerAccountId: parsedData[campaign]?.campaign.creatorId,
    },
  });

  if (!campaignCreator) {
    redirect("/");
  }

  console.log("----> HERE", parsedData[campaign]?.pledge.startDate);

  const items = await db.item.findMany({
    where: {
      AND: [
        {
          campaign: campaign,
          userId: campaignCreator.userId,
        },
        {
          OR: [
            {
              // Items where the subscription start date is within the item's available range
              AND: [
                {
                  startDate: {
                    lte: parsedData[campaign]?.pledge.startDate,
                  },
                },
                {
                  endDate: {
                    gte: parsedData[campaign]?.pledge.startDate,
                  },
                },
              ],
            },
            {
              AND: [
                {
                  startDate: {
                    gte: parsedData[campaign]?.pledge.startDate,
                  },
                },
                {
                  startDate: {
                    lte: new Date(),
                  },
                  endDate: {
                    gte: new Date(),
                  },
                },
              ],
              // Items that start after the subscription start date
            },
          ],
        },
      ],
    },
    include: {
      files: true,
    },
  });

  return <Library id={id} items={items} />;
}
