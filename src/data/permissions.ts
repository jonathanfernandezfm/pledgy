import { fetchItem } from "@/lib/items";
import { getPatreonUser } from "@/lib/patreon";
import { type Item } from "@prisma/client";
import { type Session } from "next-auth";

export const isItemPermittedForUser = async (item: Item, session: Session) => {
  const userOwnsFile = item.userId === session.user.id;
  if (userOwnsFile) return true;

  const campaignId = item?.campaign;
  if (!campaignId) return false;

  const patreonUser = await getPatreonUser(session.accessToken);
  const pledgeInfo = patreonUser.find((c) => c.campaign.id === campaignId);

  if (!pledgeInfo) return false;

  const itemObject = await fetchItem(pledgeInfo, item.id);

  if (!itemObject) return false;

  return true;
};
