import { getPatreonUser } from "@/lib/patreon";
import { type PledgeData } from "@/schemas/UserPatreon";
import { db } from "@/server/db";
import { type Item, type Prisma } from "@prisma/client";
import { type Session } from "next-auth";

export const pledgeConditionsDB = (campaign: PledgeData) => {
  const OR: Prisma.ItemWhereInput[] = [];

  const sortedHistory = [...campaign.history].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const currentSubEndDate = campaign.pledge.endDate ?? new Date();

  sortedHistory.reverse().forEach((pledge) => {
    if (pledge.type === "start") {
      const nextPledgeEnd = sortedHistory.find((h) => h.type === "end" && new Date(h.date).getTime() > new Date(pledge.date).getTime());
      if (nextPledgeEnd) {
        OR.push({
          AND: [{ startDate: { gte: pledge.date } }, { startDate: { lte: nextPledgeEnd.date } }, { tier: { has: pledge.tierId } }],
        });
        OR.push({
          AND: [{ endDate: { gte: pledge.date } }, { endDate: { lte: nextPledgeEnd.date } }, { tier: { has: pledge.tierId } }],
        });
      } else {
        OR.push({
          AND: [{ startDate: { gte: pledge.date } }, { startDate: { lte: currentSubEndDate } }, { tier: { has: pledge.tierId } }],
        });
        OR.push({
          AND: [{ endDate: { gte: pledge.date } }, { endDate: { lte: currentSubEndDate } }, { tier: { has: pledge.tierId } }],
        });
      }
    }
  });

  console.log(sortedHistory.find((h) => h.type === "start"));
  OR.push({
    permanent: sortedHistory.find((h) => h.type === "start") ? true : undefined,
  });

  return OR;
};

export const isItemPermittedForUser = async (item: Item, session: Session) => {
  const userOwnsFile = item.userId === session.user.id;
  if (userOwnsFile) return true;

  const campaignId = item?.campaign;
  if (!campaignId) return false;

  const patreonUser = await getPatreonUser(session.accessToken);
  const pledgeInfo = patreonUser.find((c) => c.campaign.id === campaignId);

  if (!pledgeInfo?.pledge?.startDate) return false;
  if (!pledgeInfo.campaign.creatorId) return false;

  const campaignCreator = await db.account.findFirst({
    where: {
      providerAccountId: pledgeInfo.campaign.creatorId,
    },
  });

  if (!campaignCreator) return false;

  const pledgeStart = new Date(pledgeInfo.pledge.startDate);
  if (!item?.startDate || !item?.endDate) return false;
  const { startDate, endDate } = item;

  const isWithinPeriod =
    (pledgeStart.getTime() >= startDate.getTime() && pledgeStart.getTime() <= endDate.getTime()) ||
    (pledgeStart.getTime() <= startDate.getTime() && new Date().getTime() >= startDate.getTime() && new Date().getTime() <= endDate.getTime());

  if (!isWithinPeriod) {
    return false;
  }

  return true;
};
