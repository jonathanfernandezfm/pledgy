"use client";

import { parseMyUserPledges } from "@/lib/patreon";
import { type PatreonResponse } from "@/schemas/PatreonRequest";
import { type Pledge, type PledgeData, type UserPatreon } from "@/schemas/UserPatreon";
import { type FC, createContext, useContext, useEffect, useMemo, useState } from "react";

interface PatreonProviderProps {
  children: React.ReactNode;
  data: PatreonResponse<UserPatreon> | null;
}

interface PatreonContextState {
  email?: string;
  name?: string;
  avatar?: string;
  avatarCreator?: string;
  url?: string;
  pledges?: Pledge[];
  relations?: any;
  campaign?: string;
  tiers?: {
    id: string;
    title: string;
    description: string;
    amount: number;
    patron_currency: string;
    published: boolean;
  }[];
  userPledges?: Record<string, PledgeData>;
}

export const PatreonContext = createContext<PatreonContextState>({} as PatreonContextState);

export function usePatreon(): PatreonContextState {
  return useContext(PatreonContext);
}

export const PatreonProvider: FC<PatreonProviderProps> = ({ children, data }) => {
  const [email, setEmail] = useState<string>();
  const [name, setName] = useState<string>();
  const [avatar, setAvatar] = useState<string>();
  const [avatarCreator, setAvatarCreator] = useState<string>();
  const [url, setUrl] = useState<string>();
  const [pledges, setPledges] = useState<Pledge[]>();
  const [relations, setRelations] = useState<any>();
  const [campaign, setCampaign] = useState<any>();
  const [tiers, setTiers] = useState<any>();

  const [userPledges, setUserPledges] = useState<Record<string, PledgeData>>();

  useEffect(() => {
    if (!data) return;

    const parsedData = parseMyUserPledges(data?.data.relationships.pledges?.data ?? [], data.included);
    setUserPledges(parsedData);

    setData({
      email: data.data.attributes.email,
      name: data.data.attributes.full_name,
      avatar: data.data.attributes.image_url,
      url: data.data.attributes.url,
      avatarCreator: data.included.find((i) => i.type === "campaign" && i.id === data.data.relationships.campaign.data.id).attributes.avatar_photo_image_urls.thumbnail,
      pledges: data.data.relationships.pledges?.data,
      relations: data.included,
      campaign: data.data.relationships.campaign.data.id,
      tiers: data.included
        .filter((i) => i.type === "reward" && i.relationships?.campaign.data.id === data.data.relationships.campaign.data.id)
        .filter((i) => !i.attributes.is_free_tier)
        .map((i) => ({
          id: i.id,
          title: i.attributes.title,
          description: i.attributes.description,
          amount: i.attributes.amount,
          patron_currency: i.attributes.patron_currency,
          published: i.attributes.published,
        })),
    });
  }, [data]);

  const setData = (data: PatreonContextState) => {
    setEmail(data.email);
    setName(data.name);
    setAvatar(data.avatar);
    setUrl(data.url);
    setAvatarCreator(data.avatarCreator);
    setPledges(data.pledges);
    setRelations(data.relations);
    setCampaign(data.campaign);
    setTiers(data.tiers);
  };

  const context = useMemo(
    () => ({ email, name, avatar, url, avatarCreator, pledges, relations, campaign, tiers, userPledges }),
    [email, name, avatar, url, avatarCreator, pledges, relations, campaign, tiers, userPledges],
  );

  return <PatreonContext.Provider value={context}>{children}</PatreonContext.Provider>;
};
