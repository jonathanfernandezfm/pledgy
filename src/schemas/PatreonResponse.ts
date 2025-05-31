export interface PatreonResponse<T> {
  data: T;
  included: any[];
  meta: {
    pagination: {
      cursors: object;
      total: number;
    };
  };
}

// General Link Structures
export interface SelfLink {
  self: string;
}

export interface RelatedLink {
  related: string;
}

// Pointer types for relationships
export interface MembershipPointer {
  id: string;
  type: "member";
}

export interface CampaignPointer {
  id: string;
  type: "campaign";
}

export interface TierPointer {
  id: string;
  type: "tier";
}

export interface PledgeHistoryPointer {
  id: string;
  type: "pledge-event";
}

export interface CreatorUserPointer {
  id: string;
  type: "user";
}

// If campaign_installations can have data, define its pointer type
// Based on the example, it's empty, but this allows for future data.
export interface CampaignInstallationPointer {
  id: string;
  type: string; // Replace 'string' with a specific literal if known, e.g., "installation"
}

// Attributes export interfaces
export interface UserAttributes {
  email: string;
  full_name: string;
}

export interface MemberAttributes {
  currently_entitled_amount_cents: number;
  last_charge_date: string | null;
  last_charge_status: string | null; // e.g., "Paid"
  lifetime_support_cents: number;
  patron_status: string | null; // e.g., "active_patron"
  pledge_relationship_start: string;
  next_charge_date: string | null; // e.g., "2023-10-01T00:00:00Z"
}

export interface PledgeHistoryAttributes {
  amount_cents: number;
  currency_code: string;
  date: string; // e.g., "2023-10-01T00:00:00Z"
  payment_status: string | null; // e.g., "Paid"
  pledge_payment_status: string; // e.g., "active"
  tier_id: string;
  tier_title: string;
  type: string; // e.g., "pledge"
}

export interface CampaignAttributes {
  creation_name: string;
  image_small_url: string;
  image_url: string;
  url: string;
}

export interface CreatorUserAttributes {
  full_name: string;
}

export interface TierAttributes {
  amount_cents: number;
  title: string;
}

// Relationships export interfaces
export interface UserRelationships {
  memberships: {
    data: MembershipPointer[];
  };
}

export interface MemberRelationships {
  campaign: {
    data: CampaignPointer;
    links: RelatedLink;
  };
  currently_entitled_tiers: {
    data: TierPointer[];
  };
  pledge_history: {
    data: PledgeHistoryPointer[];
  };
}

export interface CampaignRelationships {
  campaign_installations: {
    data: CampaignInstallationPointer[]; // Empty array in example, typed for potential content
  };
  creator: {
    data: CreatorUserPointer;
    links: RelatedLink;
  };
}

// Main Data Object (Primary Resource)
export interface UserResource {
  attributes: UserAttributes;
  id: string;
  relationships: UserRelationships;
  type: "user";
}

// Included Resource Types
export interface MemberResource {
  attributes: MemberAttributes;
  id: string;
  relationships: MemberRelationships;
  type: "member";
}

export interface CampaignResource {
  attributes: CampaignAttributes;
  id: string;
  relationships: CampaignRelationships;
  type: "campaign";
}

export interface PledgeHistoryResource {
  attributes: PledgeHistoryAttributes;
  id: string;
  type: "pledge-event";
}

export interface CreatorUserResource {
  attributes: CreatorUserAttributes;
  id: string;
  type: "user"; // Note: No relationships block in the example for this included user
}

export interface TierResource {
  attributes: TierAttributes;
  id: string;
  type: "tier"; // Note: No relationships block in the example for this included tier
}

// Union type for all possible items in the 'included' array
export type IncludedResource = MemberResource | CampaignResource | CreatorUserResource | TierResource | PledgeHistoryResource;

// Root export interface for the entire JSON payload
export interface PatreonUserData {
  data: UserResource;
  included: IncludedResource[];
  links: SelfLink;
}

// Example usage (optional, for demonstration):
// const patreonData: PatreonUserData = /* your JSON data */;
// console.log(patreonData.data.attributes.email);
// patreonData.included.forEach(item => {
//   if (item.type === "member") {
//     console.log(item.attributes.patron_status);
//   } else if (item.type === "campaign") {
//     console.log(item.attributes.creation_name);
//   }
// });
