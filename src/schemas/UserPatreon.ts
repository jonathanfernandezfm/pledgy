import { type months } from "@/schemas/CreateItemSchema";

export interface UserPatreon {
  attributes: {
    discord_id: string;
    email: string;
    name: string;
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

export interface PledgeOld {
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
    pledge_history: {
      data: {
        id: string;
        type: string;
      }[];
    };
  };
}

export interface PledgeEvent {
  id: string;
  type: string;
  attributes: {
    amount_cents: number;
    currency_code: string;
    date: string;
    payment_status: string | null;
    pledge_payment_status: string;
    tier_id: string;
    tier_title: string;
    type: string;
  };
}

export interface PledgeFormatted {
  name: string;
  email: string;
  status: string;
  reward: {
    month: string;
    year: number;
  } | null;
  monthsAsPatron: number;
  startTime: string;
  tierId: string | undefined;
  tierName: string;
  thumbnail: string;
}

export interface Campaign {
  id?: string | null;
  name?: string | null;
  description?: string | null;
  image?: string | null;
  url?: string | null;
  creatorId?: string | null;
}
export interface History {
  type: "start" | "end";
  date: string;
  amount: number;
  currency: string;
  tierId?: string | null;
  tierName?: string | null;
}
export interface Tier {
  id?: string | null;
  name?: string | null;
  price?: number | null;
  image?: string | null;
  description?: string | null;
}

export interface Pledge {
  id?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  monthsAsPatron?: number | null;
  startMonth?: (typeof months)[number] | null;
  price?: number | null;
  status: string | null;
}

export interface PledgeData {
  campaign: Campaign;
  tier: Tier;
  pledge: Pledge;
  history: History[];
}
