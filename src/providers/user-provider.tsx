"use client";

import { parseCurrentUserPledges } from "@/lib/patreon";
import { type CampaignParsed } from "@/schemas/Campaign";
import { type PatreonResponse } from "@/schemas/PatreonResponse";
import { type Pledge, type PledgeData, type UserPatreon } from "@/schemas/UserPatreon";
import { type FC, createContext, useContext, useEffect, useMemo, useState } from "react";

interface PatreonProviderProps {
  children: React.ReactNode;
  data: PatreonResponse<UserPatreon> | null;
  extraCampaignsAllowed?: CampaignParsed[];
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

export const PatreonProvider: FC<PatreonProviderProps> = ({ children, data, extraCampaignsAllowed }) => {
  const [email, setEmail] = useState<string>();
  const [name, setName] = useState<string>();
  const [avatar, setAvatar] = useState<string>();
  const [avatarCreator, setAvatarCreator] = useState<string>();
  const [url, setUrl] = useState<string>();
  const [pledges, setPledges] = useState<Pledge[]>();
  const [relations, setRelations] = useState<any>();
  const [tiers, setTiers] = useState<any>();

  const [userPledges, setUserPledges] = useState<Record<string, PledgeData>>();

  useEffect(() => {
    if (!data) return;

    console.log(data);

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
  }, [data]);

  const context = useMemo(
    () => ({
      extraCampaignsAllowed,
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
