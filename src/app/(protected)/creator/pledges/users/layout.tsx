import { loadCampaigns, loadPledges } from "@/lib/patreon";
import { PledgesProvider } from "@/providers/pledges-provider";
import { auth } from "@/server/auth";
import "@/styles/globals.css";

import { redirect } from "next/navigation";

export default async function UsersLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await auth();
  if (!session?.accessToken) return null;

  const campaigns = await loadCampaigns(session.accessToken);
  if (!campaigns.data[0]) return null;

  const pledges = await loadPledges(campaigns.data[0].id, session.accessToken);

  if (!session) {
    redirect("/");
  }

  return <PledgesProvider data={pledges}>{children}</PledgesProvider>;
}
