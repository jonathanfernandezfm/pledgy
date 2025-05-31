import { BillingDialog } from "@/components/billing-dialog";
import { DownloadQueue } from "@/components/download-queue";
import { SidebarMain } from "@/components/sidebar";
import { SubscriptionDialog } from "@/components/subscription-dialog";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/toaster";
import { validateSession } from "@/lib/auth";
import { upsertCampaign } from "@/lib/campaign";
import { loadCurrentUser, loadCurrentUserExtra } from "@/lib/patreon";
import { extractAllowedCampaigns } from "@/lib/utils";
import { PatreonProvider } from "@/providers/user-provider";
import { type MemberResource } from "@/schemas/PatreonResponse";
import { db } from "@/server/db";
import "@/styles/globals.css";

export default async function ProtectedLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await validateSession();
  const userData = await loadCurrentUser(session.accessToken);
  const extraUserData = await loadCurrentUserExtra(session.accessToken);

  const user = await db.user.findFirst({
    where: {
      id: session.user.id,
    },
  });

  if (!user) {
    return <></>;
  }

  await upsertCampaign(userData);

  const membershipIds = extraUserData.data?.relationships?.memberships?.data.map((m: any) => {
    const included = extraUserData.included.find((i) => i.id === m.id && i.type === "member");

    return (included as MemberResource)?.relationships?.campaign?.data?.id ?? "";
  });

  const campaigns = await db.campaign.findMany({
    where: {
      patreonId: {
        in: membershipIds,
      },
    },
  });

  return (
    <PatreonProvider data={userData} extraData={extraUserData} campaigns={campaigns} extraCampaignsAllowed={extractAllowedCampaigns(user)}>
      <SidebarProvider>
        <SidebarMain />
        <SidebarInset className="relative bg-workspace p-6 pt-16 sm:pt-6">{children}</SidebarInset>
      </SidebarProvider>
      <Toaster />
      <DownloadQueue />
      <SubscriptionDialog />
      <BillingDialog />
    </PatreonProvider>
  );
}
