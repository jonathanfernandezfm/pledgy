import { loadPledges } from "@/lib/patreon";
import { PledgesProvider } from "@/providers/pledges-provider";
import { auth } from "@/server/auth";
import "@/styles/globals.css";

import { redirect } from "next/navigation";

export default async function UsersLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await auth();
  if (!session?.accessToken) return null;

  const pledges = await loadPledges(session.accessToken);

  console.log(pledges);
  if (!session) {
    redirect("/");
  }

  return <PledgesProvider data={pledges}>{children}</PledgesProvider>;
}
