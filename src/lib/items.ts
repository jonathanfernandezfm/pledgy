import { buildEntitlementWhere } from "@/lib/db-helper";
import { buildLoyaltyWhere } from "@/lib/loyalties";
import { type PledgeData } from "@/schemas/UserPatreon";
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

export const fetchLoyalties = async (data: PledgeData, limit?: number) => {
  if (!data?.tier.id) return [];
  if (!data.pledge.startDate) return [];

  const itemsLoyalties = await db.item.findMany({
    where: {
      campaign: data.campaign.id,
      status: "published",
      OR: buildLoyaltyWhere(data),
    },
    orderBy: [
      {
        year: "asc",
      },
      {
        month: "asc",
      },
    ],
    include: {
      files: {
        orderBy: { order: "asc" },
      },
    },
    take: limit,
  });

  return itemsLoyalties;
};

export const fetchItems = async (data: PledgeData, limit?: number) => {
  const items = await db.item.findMany({
    where: {
      campaign: data.campaign.id,
      status: "published",
      OR: buildEntitlementWhere(data),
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
    take: limit,
  });

  return items;
};

export const fetchItem = async (data: PledgeData, itemId: string) => {
  const item = await db.item.findUnique({
    where: {
      id: itemId,
      status: "published",
      campaign: data.campaign.id,
      OR: [
        {
          OR: buildEntitlementWhere(data),
        },
        {
          OR: buildLoyaltyWhere(data),
        },
      ],
    },
    include: {
      files: {
        orderBy: { order: "asc" },
      },
    },
  });

  return item;
};

export const fetchAll = async (campaignId: string) => {
  const items = await db.item.findMany({
    where: {
      campaign: campaignId,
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

  return items;
};
