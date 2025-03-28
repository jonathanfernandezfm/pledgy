import { Library } from "@/components/library";
import { loadUser, parsePledges } from "@/lib/patreon";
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
  const parsedData = parsePledges(userData?.data.relationships.pledges?.data, userData.included);

  const campaignCreator = await db.account.findFirst({
    where: {
      providerAccountId: parsedData[campaign]?.campaign.creatorId,
    },
  });

  if (!campaignCreator) {
    redirect("/");
  }

  const items = await db.item.findMany({
    where: {
      userId: campaignCreator.userId,
      startDate: {
        lte: new Date(),
      },
      endDate: {
        gte: new Date(),
      },
    },
    include: {
      files: true,
    },
  });

  console.log(items);

  return (
    <div>
      <Library id={id} items={items} />
    </div>
  );
}
