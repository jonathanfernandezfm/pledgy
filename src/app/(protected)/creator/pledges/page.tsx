import { Breadcrumb } from "@/components/breadcrum";
import { PledgesTable } from "@/components/tables/pledges-table";
import { validateSession } from "@/lib/auth";
import { getOldestItem } from "@/lib/items";
import { loadPatronsSubscribers } from "@/lib/patreon";

export default async function PledgesPage() {
  const session = await validateSession();

  const oldestItem = await getOldestItem(session.user.creatorCampaignId);
  const pledges = await loadPatronsSubscribers(session.accessToken, oldestItem);

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Pledges", href: "/pledges" },
          ]}
        />
      </div>
      <div>
        <h1 className="mb-6 text-2xl font-bold">Patron Subscribers</h1>
        <PledgesTable pledges={pledges} />
      </div>
    </div>
  );
}
