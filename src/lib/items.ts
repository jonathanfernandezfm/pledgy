import { pledgeConditionsDB } from "@/data/permissions";
import { calculateRewardMonth } from "@/lib/patreon";
import { months } from "@/schemas/CreateItemSchema";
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

export const fetchRoyalties = async (data: PledgeData, itemId?: string, limit = 20) => {
  if (!data.pledge.startDate) return [];
  const rewardDate = calculateRewardMonth(new Date(data.pledge.startDate));

  if (!rewardDate) return [];

  const rewardMonthIndex = months.indexOf(rewardDate.month.toLowerCase() as (typeof months)[number]);
  const itemsRoyalties = await db.item.findMany({
    where: {
      campaign: data.campaign.id,
      status: "published",
      OR: [
        {
          year: { gt: rewardDate.year },
        },
        {
          year: rewardDate.year,
          month: { gte: rewardMonthIndex },
        },
      ],
      startDate: {
        lt: data?.pledge.startDate,
      },
      rewardTier: {
        has: data?.tier.id,
      },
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
      files: true,
    },
    take: limit,
  });

  return itemsRoyalties;
};

export const fetchItems = async (data: PledgeData, limit?: number) => {
  const items = await db.item.findMany({
    where: {
      campaign: data.campaign.id,
      status: "published",
      OR: pledgeConditionsDB(data),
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

  console.log(JSON.stringify(pledgeConditionsDB(data), null, 2));
  return items;
};

export const fetchItem = async (data: PledgeData, itemId: string) => {
  const rewardDate = calculateRewardMonth(new Date(data.pledge.startDate!));

  let extraConditionsOR: any = [];
  if (rewardDate) {
    const rewardMonthIndex = months.indexOf(rewardDate.month.toLowerCase() as (typeof months)[number]) + 1;

    extraConditionsOR = [
      {
        year: { gt: rewardDate.year },
      },
      {
        year: rewardDate.year,
        month: { gte: rewardMonthIndex },
      },
    ];
  }

  const item = await db.item.findUnique({
    where: {
      id: itemId,
      status: "published",
      campaign: data.campaign.id,
      OR: [
        {
          OR: pledgeConditionsDB(data),
        },
        {
          OR: extraConditionsOR,
          startDate: {
            lt: data.pledge.startDate!,
          },
          rewardTier: {
            has: data?.tier.id,
          },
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
