import { type months } from "@/schemas/CreateItemSchema";

export interface UserPatreon {
  attributes: {
    discord_id: string;
    email: string;
    first_name: string;
    full_name: string;
    image_url: string;
    is_email_verified: boolean;
    url: string;
  };
  id: string;
  relationships: {
    pledges: {
      data: Pledge[];
    };
    campaign: {
      data: {
        id: string;
      };
    };
  };
  type: string;
}

export interface Pledge {
  type: "pledge";
  id: string;
  attributes: {
    amount_cents: number;
    created_at: string;
    currency: string;
    declined_since: string;
    patron_pays_fees: boolean;
    pledge_cap_cents: number;
    total_historical_amount_cents: number;
    is_paused: boolean;
    status: string;
    has_shipping_address: boolean;
    is_lifetime: boolean;
    full_name: string;
    email: string;
    patron_status: string;
    pledge_relationship_start: string;
  };
  relationships: {
    patron: string;
    reward: string;
    creator: string;
    address: string;
    currently_entitled_tiers: {
      data: {
        id: string;
      }[];
    };
  };
}

export interface PledgeFormatted {
  name: string;
  email: string;
  status: string;
  start_time: string;
  tier_id: string | undefined;
  tier_name: string;
}

export interface PledgeData {
  campaign: {
    id: string;
    name: string;
    description: string;
    image: string;
    url: string;
    creatorId: string;
  };
  tier: {
    id: string;
    name: string;
    price: number;
    image: string;
    description: string;
  };
  pledge: {
    id: string;
    startDate: string;
    monthsAsPatron: number;
    startMonth: (typeof months)[number] | null;
    currency: string;
    price: number;
  };
}
