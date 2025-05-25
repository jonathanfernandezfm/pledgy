import { type Campaign, type CampaignParsed } from "@/schemas/Campaign";
import { type PatreonResponse } from "@/schemas/PatreonResponse";
import { type Pledge, type PledgeData, type PledgeEvent, type PledgeFormatted, type UserPatreon } from "@/schemas/UserPatreon";
import { type Item, type User } from "@prisma/client";
import { cache } from "react";

export const loadCurrentUser = cache(async (auth: string): Promise<PatreonResponse<UserPatreon>> => {
  return fetch(`https://www.patreon.com/api/oauth2/api/current_user`, {
    headers: {
      Authorization: `Bearer ${auth}`,
      "User-Agent": "node",
    },
  }).then((res) => res.json()) as Promise<PatreonResponse<UserPatreon>>;
});

export const loadUserAndCampaign = cache(async (auth: string, userId: string): Promise<PatreonResponse<UserPatreon>> => {
  return fetch(`https://www.patreon.com/api/user/${userId}`, {
    headers: {
      Authorization: `Bearer ${auth}`,
      "User-Agent": "node",
    },
    next: { revalidate: 180, tags: ["patreon-user"] },
  })
    .then((res) => {
      console.log(res);
      return res;
    })
    .then((res) => res.json())
    .then((res) => {
      console.log(res);
      return res as PatreonResponse<UserPatreon>;
    })
    .catch((err) => console.log(err)) as Promise<PatreonResponse<UserPatreon>>;
});

export const loadCampaignAllowedBySlug = cache(async (auth: string, user: User, patreonSlug?: string): Promise<CampaignParsed | CampaignParsed[] | undefined> => {
  if (!user?.allowedCampaigns || user.allowedCampaigns.length === 0) {
    return undefined;
  }

  const allowedCampaigns = await Promise.all(user.allowedCampaigns.map(async (c: string) => await loadUserAndCampaign(auth, c)));
  const campaigns = allowedCampaigns.filter((c) => !!c && !!c.included);

  console.log("loading campaign", auth, user);
  if (patreonSlug && campaigns?.length > 0) {
    const allowedCreator = campaigns?.find((c) => c.included.find((i: any) => i.type === "campaign" && (i.attributes.name as string).toLocaleLowerCase() === patreonSlug.replaceAll("-", " ")));
    const allowedCampaign = allowedCreator?.included?.find((i: any) => i.type === "campaign" && (i.attributes.name as string).toLocaleLowerCase() === patreonSlug.replaceAll("-", " "));
    return {
      id: allowedCampaign.id,
      name: allowedCampaign.attributes.name,
      creation_name: allowedCampaign.attributes.creation_name,
      image: allowedCampaign.attributes.avatar_photo_url,
      url: allowedCampaign.attributes.url,
    };
  } else if (campaigns.length > 0) {
    const allowedCreator = campaigns.map((c) => ({
      id: c.included?.find((i: any) => i.type === "campaign").id,
      name: c.included?.find((i: any) => i.type === "campaign").attributes.name,
      creation_name: c.included?.find((i: any) => i.type === "campaign").attributes.creation_name,
      image: c.included?.find((i: any) => i.type === "campaign").attributes.avatar_photo_url,
      url: c.included?.find((i: any) => i.type === "campaign").attributes.url,
    }));
    return allowedCreator;
  }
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

  console.log(pledges.data.filter((m) => m.attributes.full_name.includes("leonn")));
  const members = pledges.data.filter((member: { attributes: { patron_status: string } }) => member.attributes.patron_status === "active_patron");

  const currentDate = new Date();

  return members.map((pledge: Pledge): PledgeFormatted => {
    const { full_name, email, patron_status, pledge_relationship_start } = pledge.attributes;

    const lastPledgeId = pledge.relationships.pledge_history.data.find((i) => i.type === "pledge-event" && i.id.includes("pledge_start"))?.id;
    // console.log(JSON.stringify(pledges.data));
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
  console.log("breaking all");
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
        description: campaign.attributes.description,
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
