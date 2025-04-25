import { loadUser, parseMyUserPledges } from "@/lib/patreon";
import { db } from "@/server/db";
import { type Item } from "@prisma/client";
import { type Session } from "next-auth";

export const pledgeConditionsDB = (pledgeStartDate: string) => ({
  OR: [
    {
      AND: [
        {
          startDate: {
            lte: pledgeStartDate,
          },
        },
        {
          endDate: {
            gte: pledgeStartDate,
          },
        },
      ],
    },
    {
      AND: [
        {
          startDate: {
            gte: pledgeStartDate,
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
    },
  ],
});

export const isItemPermittedForUser = async (item: Item, session: Session) => {
  const userOwnsFile = item.userId === session.user.id;
  console.log("User owns file", userOwnsFile, item.userId, session.user.id);
  if (userOwnsFile) return true;

  const campaignId = item?.campaign;
  if (!campaignId) return false;

  const userData = await loadUser(session.accessToken);
  const pledges = parseMyUserPledges(userData?.data.relationships.pledges?.data, userData.included);
  const pledgeInfo = pledges[campaignId];

  console.log("Pledge info", pledgeInfo);

  if (!pledgeInfo?.pledge?.startDate) return false;

  const campaignCreator = await db.account.findFirst({
    where: {
      providerAccountId: pledgeInfo.campaign.creatorId,
    },
  });

  if (!campaignCreator) return false;

  const pledgeStart = new Date(pledgeInfo.pledge.startDate);
  console.log(item);
  if (!item?.startDate || !item?.endDate) return false;
  const { startDate, endDate } = item;

  const isWithinPeriod =
    (pledgeStart.getTime() >= startDate.getTime() && pledgeStart.getTime() <= endDate.getTime()) ||
    (pledgeStart.getTime() <= startDate.getTime() && new Date().getTime() >= startDate.getTime() && new Date().getTime() <= endDate.getTime());

  console.log(isWithinPeriod, pledgeStart, startDate, endDate);
  if (!isWithinPeriod) {
    return false;
  }

  return true;
};
