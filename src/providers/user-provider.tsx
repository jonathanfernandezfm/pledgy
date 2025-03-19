"use client";

import { type PatreonResponse } from "@/schemas/PatreonRequest";
import { type Pledge, type User } from "@/schemas/User";
import {
  type FC,
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

interface UserProviderProps {
  children: React.ReactNode;
  data: PatreonResponse<User> | null;
}

interface UserContextState {
  email?: string;
  name?: string;
  avatar?: string;
  avatarCreator?: string;
  url?: string;
  pledges?: Pledge[];
  relations?: any;
}

export const UserContext = createContext<UserContextState>(
  {} as UserContextState,
);

export function useUserState(): UserContextState {
  return useContext(UserContext);
}

export const UserProvider: FC<UserProviderProps> = ({ children, data }) => {
  const [email, setEmail] = useState<string>();
  const [name, setName] = useState<string>();
  const [avatar, setAvatar] = useState<string>();
  const [avatarCreator, setAvatarCreator] = useState<string>();
  const [url, setUrl] = useState<string>();
  const [pledges, setPledges] = useState<Pledge[]>();
  const [relations, setRelations] = useState<any>();

  useEffect(() => {
    if (!data) return;

    setData({
      email: data.data.attributes.email,
      name: data.data.attributes.full_name,
      avatar: data.data.attributes.image_url,
      url: data.data.attributes.url,
      avatarCreator: data.included.find(
        (i) =>
          i.type === "campaign" &&
          i.id === data.data.relationships.campaign.data.id,
      ).attributes.avatar_photo_image_urls.thumbnail,
      pledges: data.data.relationships.pledges?.data,
      relations: data.included,
    });
  }, [data]);

  const setData = (data: UserContextState) => {
    setEmail(data.email);
    setName(data.name);
    setAvatar(data.avatar);
    setUrl(data.url);
    setAvatarCreator(data.avatarCreator);
    setPledges(data.pledges);
    setRelations(data.relations);
  };

  const context = useMemo(
    () => ({ email, name, avatar, url, avatarCreator, pledges, relations }),
    [email, name, avatar, url, avatarCreator, pledges, relations],
  );

  return (
    <UserContext.Provider value={context}>{children}</UserContext.Provider>
  );
};
