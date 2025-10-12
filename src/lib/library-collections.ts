import "server-only";

import { fetchAccessibleItemIds } from "@/lib/items";
import { type PledgeData } from "@/schemas/UserPatreon";
import { db } from "@/server/db";
import { type LibraryCollectionSummary } from "@/types/library";

interface ResolveCampaignArgs {
  patreonId?: string | null;
  campaignId?: string | null;
}

const resolveCampaignRecordId = async ({ patreonId, campaignId }: ResolveCampaignArgs) => {
  const conditions = [];

  if (campaignId) {
    conditions.push({ id: campaignId });
  }

  if (patreonId) {
    conditions.push({ patreonId });
  }

  if (conditions.length === 0) {
    return null;
  }

  const campaign = await db.campaign.findFirst({
    where: {
      OR: conditions,
    },
    select: {
      id: true,
    },
  });

  return campaign?.id ?? null;
};

const loadCollections = async (campaignRecordId: string, accessibleItemIds?: Set<string>): Promise<LibraryCollectionSummary[]> => {
  const accessibleIdsArray = accessibleItemIds ? Array.from(accessibleItemIds) : undefined;

  if (accessibleIdsArray && accessibleIdsArray.length === 0) {
    return [];
  }

  const itemFilter = {
    status: "published" as const,
    ...(accessibleIdsArray ? { id: { in: accessibleIdsArray } } : {}),
  };

  const whereClause = accessibleIdsArray
    ? {
        campaignId: campaignRecordId,
        items: {
          some: itemFilter,
        },
      }
    : {
        campaignId: campaignRecordId,
        items: {
          some: {
            status: "published" as const,
          },
        },
      };

  const collections = await db.collection.findMany({
    where: whereClause,
    orderBy: { createdAt: "desc" },
    include: {
      items: {
        where: itemFilter,
        select: {
          id: true,
        },
      },
    },
  });

  return collections
    .map((collection) => ({
      id: collection.id,
      name: collection.name,
      description: collection.description,
      image: collection.image,
      itemCount: collection.items.length,
    }))
    .filter((collection) => collection.itemCount > 0);
};

export interface FetchLibraryCollectionsArgs extends ResolveCampaignArgs {
  accessibleItemIds?: Set<string>;
}

export const fetchCollectionsForLibrary = async ({ patreonId, campaignId, accessibleItemIds }: FetchLibraryCollectionsArgs): Promise<LibraryCollectionSummary[]> => {
  const campaignRecordId = await resolveCampaignRecordId({ patreonId, campaignId });
  if (!campaignRecordId) {
    return [];
  }

  return await loadCollections(campaignRecordId, accessibleItemIds);
};

export const fetchCollectionsForPatron = async (campaign: PledgeData): Promise<LibraryCollectionSummary[]> => {
  const patreonId = campaign.campaign.id ?? null;
  if (!patreonId) {
    return [];
  }

  const accessibleItemIds = await fetchAccessibleItemIds(campaign);
  return await fetchCollectionsForLibrary({ patreonId, accessibleItemIds });
};
