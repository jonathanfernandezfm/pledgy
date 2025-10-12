import { buildEntitlementWhere } from "@/lib/db-helper";
import { buildLoyaltyWhere } from "@/lib/loyalties";
import { type PledgeData } from "@/schemas/UserPatreon";
import { db } from "@/server/db";
import { type Prisma } from "@prisma/client";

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

const MONTH_LABELS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const monthLabelToIndex = (label: string) => {
  return MONTH_LABELS.findIndex((month) => month.toLowerCase() === label.toLowerCase());
};

const findMonthIndicesBySearch = (term: string) => {
  const lower = term.toLowerCase();
  return MONTH_LABELS.reduce<number[]>((acc, month, index) => {
    if (month.toLowerCase().includes(lower)) acc.push(index);
    return acc;
  }, []);
};

export interface AccessibleFilters {
  search?: string;
  tags?: string[];
  months?: string[];
  collectionId?: string;
}

const buildAccessWhere = (data: PledgeData) => {
  const entitlementWhere = buildEntitlementWhere(data);
  const loyaltyWhere = buildLoyaltyWhere(data);

  return {
    entitlementWhere,
    loyaltyWhere,
    accessWhere: [...entitlementWhere, ...loyaltyWhere],
  };
};

const defaultOrderBy: Prisma.ItemOrderByWithRelationInput[] = [
  { isReward: "desc" },
  { year: "desc" },
  { month: "desc" },
  { startDate: "desc" },
];

interface FetchAccessibleItemsOptions {
  limit?: number;
  skip?: number;
  orderBy?: Prisma.ItemOrderByWithRelationInput[];
  filters?: AccessibleFilters;
}

const buildFilterWhere = (filters?: AccessibleFilters) => {
  if (!filters) return undefined;

  const AND: Prisma.ItemWhereInput[] = [];

  if (filters.tags && filters.tags.length > 0) {
    AND.push({
      tags: {
        hasSome: filters.tags,
      },
    });
  }

  if (filters.months && filters.months.length > 0) {
    const monthIndices = filters.months
      .map((month) => monthLabelToIndex(month))
      .filter((index): index is number => index !== -1);

    if (monthIndices.length > 0) {
      AND.push({
        month: {
          in: monthIndices,
        },
      });
    }
  }

  if (filters.collectionId) {
    AND.push({
      collections: {
        some: {
          id: filters.collectionId,
        },
      },
    });
  }

  if (filters.search && filters.search.trim().length > 0) {
    const searchTerm = filters.search.trim();
    const numericYear = Number(searchTerm);
    const matchedMonthIndices = findMonthIndicesBySearch(searchTerm);

    const searchConditions: Prisma.ItemWhereInput[] = [
      { title: { contains: searchTerm, mode: "insensitive" } },
      { description: { contains: searchTerm, mode: "insensitive" } },
      { tags: { has: searchTerm } },
    ];

    if (!Number.isNaN(numericYear)) {
      searchConditions.push({ year: numericYear });
    }

    if (matchedMonthIndices.length > 0) {
      searchConditions.push({ month: { in: matchedMonthIndices } });
    }

    AND.push({ OR: searchConditions });
  }

  if (AND.length === 0) return undefined;
  return { AND };
};

export const fetchAccessibleItems = async (data: PledgeData, options: FetchAccessibleItemsOptions = {}) => {
  const { limit, skip, orderBy, filters } = options;
  const { accessWhere, loyaltyWhere } = buildAccessWhere(data);

  if (!accessWhere.length) {
    return [];
  }

  const items = await db.item.findMany({
    where: {
      campaign: data.campaign.id,
      status: "published",
      OR: accessWhere,
      ...buildFilterWhere(filters),
    },
    orderBy: orderBy ?? defaultOrderBy,
    include: {
      files: {
        orderBy: { order: "asc" },
      },
      collections: {
        select: {
          id: true,
        },
      },
    },
    take: limit,
    skip: skip ?? 0,
  });

  if (!loyaltyWhere.length || items.length === 0) {
    return items.map((item) => ({
      ...item,
      rewardAccessible: false,
    }));
  }

  const loyaltyMatches = await db.item.findMany({
    where: {
      campaign: data.campaign.id,
      status: "published",
      id: {
        in: items.map((item) => item.id),
      },
      OR: loyaltyWhere,
    },
    select: {
      id: true,
    },
  });

  const loyaltyIds = new Set(loyaltyMatches.map((item) => item.id));

  return items.map((item) => ({
    ...item,
    rewardAccessible: loyaltyIds.has(item.id),
  }));
};

export const fetchItem = async (data: PledgeData, itemId: string) => {
  const { accessWhere, loyaltyWhere } = buildAccessWhere(data);

  if (!accessWhere.length) {
    return null;
  }

  const item = await db.item.findUnique({
    where: {
      id: itemId,
      status: "published",
      campaign: data.campaign.id,
      OR: accessWhere,
    },
    include: {
      files: {
        orderBy: { order: "asc" },
      },
    },
  });

  if (!item) {
    return null;
  }

  if (!loyaltyWhere.length) {
    return {
      ...item,
      rewardAccessible: false,
    };
  }

  const rewardAccessible = await db.item.count({
    where: {
      id: itemId,
      campaign: data.campaign.id,
      status: "published",
      OR: loyaltyWhere,
    },
  });

  return {
    ...item,
    rewardAccessible: rewardAccessible > 0,
  };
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

export const fetchAccessibleItemIds = async (data: PledgeData) => {
  const { accessWhere } = buildAccessWhere(data);

  if (!accessWhere.length) {
    return new Set<string>();
  }

  const items = await db.item.findMany({
    where: {
      campaign: data.campaign.id,
      status: "published",
      OR: accessWhere,
    },
    select: {
      id: true,
    },
  });

  return new Set(items.map((item) => item.id));
};
