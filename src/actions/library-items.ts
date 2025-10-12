"use server";

import { fetchAccessibleItems, type AccessibleFilters } from "@/lib/items";
import { getPatreonUser } from "@/lib/patreon";
import { extractAllowedCampaigns } from "@/lib/utils";
import { db } from "@/server/db";
import { validateSession } from "@/lib/auth";
import { type File, type Item, Prisma } from "@prisma/client";

const MONTH_LABELS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;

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

export type LibraryFiltersInput = AccessibleFilters;

type PatronInput = {
  type: "patron";
  campaignSlug: string;
  skip: number;
  limit: number;
  filters: LibraryFiltersInput;
};

type CreatorInput = {
  type: "creator";
  campaignId: string;
  skip: number;
  limit: number;
  filters: LibraryFiltersInput;
};

export type LibraryFetchInput = PatronInput | CreatorInput;

export interface LibraryFetchResult {
  items: (Item & { files: File[]; collections: { id: string }[]; rewardAccessible?: boolean })[];
  hasMore: boolean;
}

const buildCreatorWhere = (campaignId: string, filters: LibraryFiltersInput) => {
  const where: Prisma.ItemWhereInput = {
    campaign: campaignId,
    status: "published",
  };

  if (filters.collectionId) {
    where.collections = {
      some: {
        id: filters.collectionId,
      },
    };
  }

  if (filters.tags && filters.tags.length > 0) {
    where.tags = { hasSome: filters.tags };
  }

  if (filters.months && filters.months.length > 0) {
    const monthIndices = filters.months.map((month) => monthLabelToIndex(month)).filter((index): index is number => index !== -1);
    if (monthIndices.length > 0) {
      where.month = { in: monthIndices };
    }
  }

  const searchTerm = filters.search?.trim();
  if (searchTerm) {
    const numericYear = Number(searchTerm);
    const matchedMonthIndices = findMonthIndicesBySearch(searchTerm);
    const OR: Prisma.ItemWhereInput[] = [{ title: { contains: searchTerm, mode: "insensitive" } }, { description: { contains: searchTerm, mode: "insensitive" } }, { tags: { has: searchTerm } }];

    if (!Number.isNaN(numericYear)) {
      OR.push({ year: numericYear });
    }

    if (matchedMonthIndices.length > 0) {
      OR.push({ month: { in: matchedMonthIndices } });
    }

    where.AND = [...(Array.isArray(where.AND) ? where.AND : []), { OR }];
  }

  return where;
};

export async function fetchLibraryItems(input: LibraryFetchInput): Promise<LibraryFetchResult> {
  const { skip, limit, filters } = input;
  const session = await validateSession();

  if (input.type === "patron") {
    const { campaignSlug } = input;

    if (!session.accessToken) {
      throw new Error("Unable to load Patreon data");
    }

    const patreonData = await getPatreonUser(session.accessToken);
    const normalizedSlug = campaignSlug.replaceAll("-", " ").toLowerCase();
    const campaign = Object.values(patreonData).find((pledge) => pledge.campaign.name?.toLowerCase() === normalizedSlug);

    if (!campaign) {
      throw new Error("Not authorized for this campaign");
    }

    const items = await fetchAccessibleItems(campaign, {
      skip,
      limit,
      filters,
    });

    return {
      items,
      hasMore: items.length === limit,
    };
  }

  const creatorCampaign = await db.campaign.findFirst({
    where: {
      userId: session.user.id,
      OR: [{ id: input.campaignId }, { patreonId: input.campaignId }],
    },
    select: {
      id: true,
      patreonId: true,
    },
  });

  let campaignIdentifier = input.campaignId;
  if (creatorCampaign?.patreonId) {
    campaignIdentifier = creatorCampaign.patreonId;
  }

  if (!creatorCampaign) {
    const userRecord = await db.user.findUnique({
      where: { id: session.user.id },
    });

    const allowedCampaigns = userRecord ? extractAllowedCampaigns(userRecord) : [];
    const hasAccess = allowedCampaigns.some((campaign) => campaign.id === input.campaignId || campaign.providerAccoundId === input.campaignId);

    if (!hasAccess) {
      throw new Error("Not authorized for this campaign");
    }
  }

  const where = buildCreatorWhere(campaignIdentifier, filters ?? {});

  const items = await db.item.findMany({
    where,
    orderBy: [{ year: "desc" }, { month: "desc" }, { startDate: "desc" }],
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
    skip,
    take: limit,
  });

  return {
    items: items.map((item) => ({ ...item, rewardAccessible: item.isReward })),
    hasMore: items.length === limit,
  };
}
