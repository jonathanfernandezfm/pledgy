import { type Campaign } from "@/schemas/Campaign";
import { type PatreonResponse } from "@/schemas/PatreonRequest";
import {
  type Pledge,
  type PledgeFormatted,
  type UserPatreon,
} from "@/schemas/UserPatreon";

export const loadUser = async (
  auth: string,
): Promise<PatreonResponse<UserPatreon>> => {
  return fetch(`https://www.patreon.com/api/oauth2/api/current_user`, {
    headers: {
      Authorization: `Bearer ${auth}`,
    },
  }).then((res) => res.json()) as Promise<PatreonResponse<UserPatreon>>;
};

export const loadCampaigns = async (
  auth: string,
): Promise<PatreonResponse<Campaign[]>> => {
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

const fields = [
  "full_name",
  "email",
  "lifetime_support_cents",
  "patron_status",
  "pledge_relationship_start",
  "next_charge_date",
  "last_charge_status",
];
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
      tier_name: pledges.included.find(
        (i) =>
          i.id === pledge.relationships.currently_entitled_tiers.data[0]?.id,
      )?.attributes.title,
    };
  });
};
