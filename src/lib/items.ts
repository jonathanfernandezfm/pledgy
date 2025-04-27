import { db } from "@/server/db";

export async function getOldestItem(campaignId?: string) {
  if (!campaignId) return null;
  const oldestYearItem = await db.item.findFirst({
    where: { campaign: campaignId, status: "published" },
    orderBy: { year: "asc" },
  });

  if (!oldestYearItem) {
    return null;
  }

  const itemsFromOldestYear = await db.item.findMany({
    where: { year: oldestYearItem.year, campaign: campaignId, status: "published" },
  });

  itemsFromOldestYear.sort((a, b) => {
    return a.month! - b.month!;
  });

  const oldestItem = itemsFromOldestYear[0];

  return oldestItem;
}
