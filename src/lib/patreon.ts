import { type Campaign } from "@/schemas/Campaign";
import { type MemberAttributes, type MemberResource, type PatreonResponse, type PatreonUserData, type TierAttributes } from "@/schemas/PatreonResponse";
import { type Pledge, type PledgeData, type PledgeEvent, type PledgeFormatted, type UserPatreon } from "@/schemas/UserPatreon";
import { db } from "@/server/db";
import { type Item } from "@prisma/client";
import { cache } from "react";

export const loadCurrentUser = cache(async (auth: string): Promise<PatreonResponse<UserPatreon>> => {
  return fetch(`https://www.patreon.com/api/oauth2/api/current_user`, {
    headers: {
      Authorization: `Bearer ${auth}`,
      "User-Agent": "node",
    },
  }).then((res) => res.json()) as Promise<PatreonResponse<UserPatreon>>;
});

export const loadCurrentUserExtra = cache(async (auth: string): Promise<PatreonUserData> => {
  return fetch(
    `https://www.patreon.com/api/oauth2/v2/identity?include=memberships,memberships.campaign,memberships.currently_entitled_tiers,memberships.pledge_history&fields[member]=next_charge_date,patron_status,last_charge_date,last_charge_status,pledge_relationship_start,lifetime_support_cents,currently_entitled_amount_cents&fields[user]=full_name,url&fields[campaign]=creation_name,url&fields[tier]=title,amount_cents`,
    {
      headers: {
        Authorization: `Bearer ${auth}`,
        "User-Agent": "node",
      },
    },
  ).then((res) => res.json()) as unknown as PatreonUserData;
});

export const loadCampaigns = cache(async (auth: string): Promise<PatreonResponse<Campaign[]>> => {
  return fetch(`https://www.patreon.com/api/oauth2/v2/campaigns`, {
    headers: {
      Authorization: `Bearer ${auth}`,
      "User-Agent": "node",
    },
  }).then((res) => res.json()) as Promise<PatreonResponse<Campaign[]>>;
});

// '?fields[member]=full_name,email,lifetime_support_cents,patron_status,pledge_relationship_start,next_charge_date,last_charge_status' +
// 					'&page[size]=100' +
// 					'&page[cursor]=' +
// 					cursor,

const fields = ["full_name", "email", "lifetime_support_cents", "patron_status", "pledge_relationship_start", "next_charge_date", "last_charge_status"];

export const loadPatronsSubscribers = cache(async (auth: string, oldestItem?: Item | null): Promise<PledgeFormatted[]> => {
  const campaigns = await loadCampaigns(auth);
  if (!campaigns.data[0]) return [];

  // TODO MAKE PAGINATION
  const pledges = (await fetch(
    `https://www.patreon.com/api/oauth2/v2/campaigns/${campaigns.data[0].id}/members?include=currently_entitled_tiers,address,pledge_history,user&fields[user]=thumb_url&fields[tier]=title&fields[member]=${fields.join(",")}&page[size]=1000`,
    {
      headers: {
        Authorization: `Bearer ${auth}`,
      },
      next: { revalidate: 180, tags: ["patreon-pledges"] }, // Cache for 180 seconds
    },
  ).then((res) => res.json())) as PatreonResponse<Pledge[]>;

  const members = pledges.data.filter((member: { attributes: { patron_status: string } }) => member.attributes.patron_status === "active_patron");

  const currentDate = new Date();

  return members.map((pledge: Pledge): PledgeFormatted => {
    const { full_name, email, patron_status, pledge_relationship_start } = pledge.attributes;

    const lastPledgeId = pledge.relationships.pledge_history.data.find((i) => i.type === "pledge-event" && i.id.includes("pledge_start"))?.id;
    const pledgeStartDate = (pledges.included.find((data: { id?: string }) => data.id === lastPledgeId) as PledgeEvent)?.attributes.date;

    // Convert pledge start date to Date object
    const startDate = new Date(pledgeStartDate);

    // Calculate the number of months they’ve been a patron
    const monthsAsPatron = (currentDate.getFullYear() - startDate.getFullYear()) * 12 + (currentDate.getMonth() - startDate.getMonth()) + 1;
    const reward = getRewardMonthConsideringOldestItem(startDate, oldestItem);

    return {
      name: full_name,
      email: email,
      status: patron_status,
      reward: reward,
      monthsAsPatron,
      startTime: pledge_relationship_start,
      tierId: pledge.relationships.currently_entitled_tiers.data[0]?.id,
      tierName: pledges.included.find((i: { id: string }) => i.id === pledge.relationships.currently_entitled_tiers.data[0]?.id)?.attributes.title,
      thumbnail: pledges.included.find((i: { id: string }) => i.id === pledge.relationships.user.data.id).attributes.thumb_url,
    };
  });
});

export const parseCurrentUserPledges = (pledges: Pledge[], relations: any[]): Record<string, PledgeData> => {
  const pledgeArray = pledges.map((p) => {
    const pledge = relations.find((r: any) => r.type === "pledge" && r.id === p.id) as Pledge;
    const reward = relations.find((r: any) => r.type === "reward" && r.id === pledge.relationships.reward.data.id);
    const campaign = relations.find((r: any) => r.type === "campaign" && r.id === reward.relationships.campaign?.data.id);

    const currentDate = new Date();
    const startDate = new Date(pledge.attributes.created_at);

    // Calculate the number of months they’ve been a patron
    const monthsAsPatron = (currentDate.getFullYear() - startDate.getFullYear()) * 12 + (currentDate.getMonth() - startDate.getMonth());

    return {
      campaign: {
        id: campaign.id,
        description: campaign.attributes.creation_name,
        name: campaign.attributes.name,
        image: campaign.attributes.avatar_photo_url,
        url: campaign.attributes.url,
        creatorId: campaign.relationships.creator.data.id,
      },
      tier: {
        id: reward.id,
        description: reward.attributes.description,
        image: reward.attributes.image_url,
        name: reward.attributes.title,
        price: reward.attributes.amount,
      },
      pledge: {
        id: pledge.id,
        startDate: pledge.attributes.created_at,
        monthsAsPatron: monthsAsPatron,
        currency: pledge.attributes.currency,
        price: pledge.attributes.amount_cents,
        startMonth: null,
      },
    };
  });

  return pledgeArray.reduce(
    (acc, curr) => {
      acc[curr.campaign.id] = curr;
      return acc;
    },
    {} as Record<string, PledgeData>,
  );
};

export function calculateRewardMonth(startDate: Date) {
  const currentDate = new Date();
  const monthsAsPatron = (currentDate.getFullYear() - startDate.getFullYear()) * 12 + (currentDate.getMonth() - startDate.getMonth());

  if (monthsAsPatron < 1) {
    return null; // Not eligible for rewards yet
  }

  // Calculate the reward month offset (2 months back + months of tenure)
  const rewardOffset = 2 + monthsAsPatron;
  const rewardDate = new Date(currentDate);
  rewardDate.setMonth(rewardDate.getMonth() - rewardOffset);

  const rewardMonth = rewardDate.toLocaleString("en", { month: "long" });
  const rewardYear = rewardDate.getFullYear();

  return {
    month: rewardMonth.charAt(0).toUpperCase() + rewardMonth.slice(1),
    year: rewardYear,
  };
}

export function getRewardMonthConsideringOldestItem(startDate: Date, oldestItem?: Item | null) {
  const reward = calculateRewardMonth(startDate);

  if (!oldestItem) return null;
  if (oldestItem?.month === null || oldestItem?.year === null || !reward) return null;

  const rewardMonthNumber = monthNameToNumber(reward.month);
  const oldestItemMonthNumber = oldestItem.month;

  // Compare year first, then month
  if (reward.year < oldestItem.year || (reward.year === oldestItem.year && rewardMonthNumber < oldestItemMonthNumber)) {
    // reward is before the oldest item, so return the oldest item
    return null;
  }

  // reward is valid
  return reward;
}

const monthNameToNumber = (month: string) => {
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return months.indexOf(month);
};

export const parseUserData = async (data: PatreonUserData): Promise<PledgeData[]> => {
  const membershipIds = data.data?.relationships?.memberships?.data.map((m: any) => {
    const included = data.included.find((i) => i.id === m.id && i.type === "member");

    return (included as MemberResource)?.relationships?.campaign?.data?.id ?? "";
  });

  const campaigns = await db.campaign.findMany({
    where: {
      patreonId: {
        in: membershipIds,
      },
    },
  });

  const memberships = data.data?.relationships?.memberships?.data;
  const membershipsPopulated = memberships
    .map((m) => {
      const included = data.included.find((i) => i.id === m.id && i.type === "member");
      const campaign = campaigns.find((c) => c.patreonId === (included as MemberResource)?.relationships?.campaign?.data.id);
      const tiers = (included as MemberResource).relationships?.currently_entitled_tiers?.data;
      const includedTiers = data.included.filter((i) => i.type === "tier" && tiers.some((t) => t.id === i.id));

      if (!campaign) {
        return null;
      }

      return {
        campaign: {
          id: campaign.patreonId,
          name: campaign.name,
          description: campaign.description,
          image: campaign.image,
          url: campaign.url,
          creatorId: "",
        },
        tier: {
          id: includedTiers.at(0)?.id,
          name: (includedTiers.at(0)?.attributes as TierAttributes).title,
          price: (includedTiers.at(0)?.attributes as TierAttributes).amount_cents,
        },
        pledge: {
          id: included?.id,
          status: (included?.attributes as MemberAttributes).patron_status,
          startDate: (included?.attributes as MemberAttributes).pledge_relationship_start,
          monthsAsPatron: 0,
          startMonth: "january" as "january" | "february" | "march" | "april" | "may" | "june" | "july" | "august" | "september" | "october" | "november" | "december",
          currency: "USD",
          price: (included?.attributes as MemberAttributes).currently_entitled_amount_cents,
        },
        history: (included as MemberResource).relationships?.pledge_history?.data
          .map((p) => {
            const event = data.included.find((i) => i.id === p.id && i.type === "pledge-event")?.attributes as any;
            if (event.type !== "pledge_start" && event.type !== "pledge_delete") return null;
            return {
              type: event.type === "pledge_start" ? "start" : ("end" as "start" | "end"),
              date: event.date as string,
              amount: event.amount_cents / 100,
              currency: event.currency_code as string,
              tierId: event.tier_id as string,
              tierName: event.tier_title as string,
            };
          })
          .filter((h) => h !== null),
      };
    })
    .filter((m) => m !== null);

  return membershipsPopulated;
};

export const getPatreonUser = async (auth: string): Promise<PledgeData[]> => {
  const userData = await loadCurrentUserExtra(auth);
  const parsedData = await parseUserData(userData);

  return parsedData;
};
