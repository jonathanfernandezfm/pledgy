import { type Campaign } from "@/schemas/Campaign";
import { type PatreonResponse } from "@/schemas/PatreonRequest";
import { type Pledge, type PledgeData, type PledgeFormatted, type UserPatreon } from "@/schemas/UserPatreon";

export const loadUser = async (auth: string): Promise<PatreonResponse<UserPatreon>> => {
  return fetch(`https://www.patreon.com/api/oauth2/api/current_user`, {
    headers: {
      Authorization: `Bearer ${auth}`,
    },
  }).then((res) => res.json()) as Promise<PatreonResponse<UserPatreon>>;
};

export const loadCampaigns = async (auth: string): Promise<PatreonResponse<Campaign[]>> => {
  return fetch(`https://www.patreon.com/api/oauth2/v2/campaigns`, {
    headers: {
      Authorization: `Bearer ${auth}`,
    },
  }).then((res) => res.json()) as Promise<PatreonResponse<Campaign[]>>;
};

// '?fields[member]=full_name,email,lifetime_support_cents,patron_status,pledge_relationship_start,next_charge_date,last_charge_status' +
// 					'&page[size]=100' +
// 					'&page[cursor]=' +
// 					cursor,

const fields = ["full_name", "email", "lifetime_support_cents", "patron_status", "pledge_relationship_start", "next_charge_date", "last_charge_status"];
export const loadPledges = async (auth: string): Promise<PledgeFormatted[]> => {
  const campaigns = await loadCampaigns(auth);
  if (!campaigns.data[0]) return [];

  const pledges = (await fetch(
    `https://www.patreon.com/api/oauth2/v2/campaigns/${campaigns.data[0].id}/members?include=currently_entitled_tiers,address&fields[tier]=title&fields[member]=${fields.join(",")}&page[size]=1000`,
    {
      headers: {
        Authorization: `Bearer ${auth}`,
      },
    },
  ).then((res) => res.json())) as PatreonResponse<Pledge[]>;

  return pledges.data.map((pledge: Pledge): PledgeFormatted => {
    return {
      name: pledge.attributes.full_name,
      email: pledge.attributes.email,
      status: pledge.attributes.patron_status,
      start_time: pledge.attributes.pledge_relationship_start,
      tier_id: pledge.relationships.currently_entitled_tiers.data[0]?.id,
      tier_name: pledges.included.find((i) => i.id === pledge.relationships.currently_entitled_tiers.data[0]?.id)?.attributes.title,
    };
  });
};

export const parsePledges = (pledges: Pledge[], relations: any[]): Record<string, PledgeData> => {
  const pledgeArray = pledges.map((p) => {
    const pledge = relations.find((r: any) => r.type === "pledge" && r.id === p.id) as Pledge;
    const reward = relations.find((r: any) => r.type === "reward" && r.id === pledge.relationships.reward.data.id);
    const campaign = relations.find((r: any) => r.type === "campaign" && r.id === reward.relationships.campaign.data.id);

    const currentDate = new Date();
    const startDate = new Date(pledge.attributes.created_at);

    // Calculate the number of months they’ve been a patron
    const monthsAsPatron = (currentDate.getFullYear() - startDate.getFullYear()) * 12 + (currentDate.getMonth() - startDate.getMonth()) + 1;
    // const rewardMonth = calculateRewardMonth(startDate);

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

function calculateRewardMonth(startDate: Date) {
  const currentDate = new Date();
  const monthsAsPatron = (currentDate.getFullYear() - startDate.getFullYear()) * 12 + (currentDate.getMonth() - startDate.getMonth());

  if (monthsAsPatron < 1) {
    return null; // Not eligible for rewards yet
  }

  // Calculate the reward month offset (4 months back + additional months of tenure)
  const rewardOffset = 2 + monthsAsPatron;
  const rewardDate = new Date(currentDate);
  rewardDate.setMonth(rewardDate.getMonth() - rewardOffset);
  const rewardMonth = rewardDate.toLocaleString("en", { month: "long" });

  return rewardMonth.charAt(0).toUpperCase() + rewardMonth.slice(1);
}
