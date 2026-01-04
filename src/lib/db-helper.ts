import { type PledgeData } from "@/schemas/UserPatreon";
import { type Prisma } from "@prisma/client";
import { addDays, addMonths, startOfMonth } from "date-fns";

export const buildEntitlementWhere = (campaign: PledgeData) => {
  const OR: Prisma.ItemWhereInput[] = [];

  const sortedHistory = [...campaign.history].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  sortedHistory.reverse().forEach((pledge) => {
    if (pledge.type === "start") {
      const actualTier = pledge.tierId === "23116271" ? "25267598" : pledge.tierId;

      const nextPledgeEnd = sortedHistory.find((h) => h.type === "end" && new Date(h.date).getTime() > new Date(pledge.date).getTime());
      const AND = [{ startDate: { gte: startOfMonth(addMonths(pledge.date, -1)) } }, { startDate: { lte: new Date() } }, { tier: { has: actualTier } }];

      if (nextPledgeEnd) {
        AND.push({
          startDate: {
            lte: addDays(startOfMonth(addMonths(nextPledgeEnd.date, 1)), -1),
          },
        });
      }

      OR.push({ AND: AND });
    }
  });

  OR.push({
    permanent: sortedHistory.find((h) => h.type === "start") ? true : undefined,
  });

  return OR;
};

export function buildEntitlementWithLoyaltyWhere(cumulativeLoyaltyMonths: { year: number; month: number }[]): Prisma.ItemWhereInput[] {
  const royaltyConditions = cumulativeLoyaltyMonths.map(({ year, month }) => ({
    AND: [{ isReward: true }, { year }, { month }],
  }));

  return royaltyConditions;
}
