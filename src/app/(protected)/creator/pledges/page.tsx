import { Breadcrumb } from "@/components/breadcrum";
import { PledgesTable } from "@/components/tables/pledges-table";
import { getOldestItem } from "@/lib/items";
import { loadCreatorPledges } from "@/lib/patreon";
import { auth } from "@/server/auth";

// export default async function Pledges() {
//   const session = await auth();
//   if (!session?.accessToken) return null;

//   const pledges = await loadCreatorPledges(session.accessToken);

//   return (
//     <div>
//       <PaidPledgesTable pledges={pledges} />
//     </div>
//   );
// }

export default async function PledgesPage() {
  const session = await auth();
  if (!session?.accessToken) return null;

  const oldestItem = await getOldestItem(session.user.campaign);
  const pledges = await loadCreatorPledges(session.accessToken, oldestItem);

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
