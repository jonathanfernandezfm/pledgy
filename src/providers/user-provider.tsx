"use client";

import { parseCurrentUserPledges } from "@/lib/patreon";
import { type CampaignParsed } from "@/schemas/Campaign";
import { type MemberAttributes, type MemberResource, type PatreonResponse, type PatreonUserData, type TierAttributes } from "@/schemas/PatreonResponse";
import { type Pledge, type PledgeData, type UserPatreon } from "@/schemas/UserPatreon";
import { type Campaign } from "@prisma/client";
import { type FC, createContext, useContext, useEffect, useMemo, useState } from "react";

interface PatreonProviderProps {
  children: React.ReactNode;
  data: PatreonResponse<UserPatreon> | null;
  extraCampaignsAllowed?: CampaignParsed[];
  campaigns: Campaign[];
  extraData: PatreonUserData;
}

interface PatreonCampaignTier {
  id: string;
  title: string;
  description: string;
  amount: number;
  patron_currency: string;
  published: boolean;
}

interface PatreonContextState {
  extraCampaignsAllowed?: CampaignParsed[];
  memberships: PledgeData[];
  user: {
    email?: string;
    name?: string;
    avatar?: string;
    url?: string;
    pledges?: Record<string, PledgeData>;
    relations?: any;
  };
  creator: {
    avatarCreator?: string;
    pledges?: Pledge[];
    tiers?: PatreonCampaignTier[];
  };
}

export const PatreonContext = createContext<PatreonContextState>({} as PatreonContextState);

export function usePatreon(): PatreonContextState {
  return useContext(PatreonContext);
}

export const PatreonProvider: FC<PatreonProviderProps> = ({ children, data, extraData, campaigns, extraCampaignsAllowed }) => {
  const [email, setEmail] = useState<string>();
  const [name, setName] = useState<string>();
  const [avatar, setAvatar] = useState<string>();
  const [avatarCreator, setAvatarCreator] = useState<string>();
  const [url, setUrl] = useState<string>();
  const [pledges, setPledges] = useState<Pledge[]>();
  const [relations, setRelations] = useState<any>();
  const [tiers, setTiers] = useState<any>();
  const [memberships, setMemberships] = useState<PledgeData[]>([]);

  const [userPledges, setUserPledges] = useState<Record<string, PledgeData>>();

  useEffect(() => {
    if (!data) return;

    const memberships = extraData.data?.relationships?.memberships?.data;
    const membershipsPopulated = memberships
      .map((m) => {
        const included = extraData.included.find((i) => i.id === m.id && i.type === "member");
        const campaign = campaigns.find((c) => c.patreonId === (included as MemberResource)?.relationships?.campaign?.data.id);
        const tiers = (included as MemberResource).relationships?.currently_entitled_tiers?.data;
        const includedTiers = extraData.included.filter((i) => i.type === "tier" && tiers.some((t) => t.id === i.id));

        if (!campaign) {
          return null;
        }

        const pledgeData: PledgeData = {
          campaign: {
            id: campaign?.patreonId,
            name: campaign?.name,
            description: campaign?.description,
            image: campaign?.image,
            url: campaign?.url,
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
            endDate: (included?.attributes as MemberAttributes).patron_status === "active_patron" ? undefined : (included?.attributes as MemberAttributes).next_charge_date,
            monthsAsPatron: 0,
            price: (included?.attributes as MemberAttributes).currently_entitled_amount_cents,
          },
          history: (included as MemberResource).relationships?.pledge_history?.data
            .map((p) => {
              const event = extraData.included.find((i) => i.id === p.id && i.type === "pledge-event")?.attributes as any;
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

        return pledgeData;
      })
      .filter((m) => m !== null);

    setMemberships(membershipsPopulated);

    const parsedData = parseCurrentUserPledges(data?.data.relationships?.pledges?.data ?? [], data.included);
    setUserPledges(parsedData);

    const tiers = data.included
      ?.filter((i) => i.type === "reward" && i.relationships?.campaign?.data.id === data.data.relationships?.campaign?.data.id)
      .filter((i) => !i.attributes.is_free_tier)
      .map((i) => ({
        id: i.id,
        title: i.attributes.title,
        description: i.attributes.description,
        amount: i.attributes.amount,
        patron_currency: i.attributes.patron_currency,
        published: i.attributes.published,
      }));

    const avatarCreator = data.included?.find((i) => i.type === "campaign" && i.id === data.data.relationships?.campaign?.data.id)?.attributes.avatar_photo_image_urls.thumbnail as string;

    setEmail(data.data.attributes.email);
    setName(data.data.attributes.full_name);
    setAvatar(data.data.attributes.image_url);
    setUrl(data.data.attributes.url);

    setAvatarCreator(avatarCreator);
    setPledges(data.data.relationships?.pledges?.data);
    setRelations(data.included);
    setTiers(tiers);
  }, [data, extraData]);

  const context = useMemo(
    () => ({
      extraCampaignsAllowed,
      memberships,
      user: {
        email,
        name,
        avatar,
        url,
        pledges: userPledges,
        relations,
      },
      creator: {
        avatarCreator,
        pledges,
        tiers,
      },
    }),
    [email, name, avatar, url, avatarCreator, pledges, relations, tiers, userPledges],
  );

  return <PatreonContext.Provider value={context}>{children}</PatreonContext.Provider>;
};
