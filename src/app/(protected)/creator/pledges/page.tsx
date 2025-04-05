import { PaidPledgesTable } from "@/components/tables/paid-pledges-table";
import { loadCreatorPledges } from "@/lib/patreon";
import { auth } from "@/server/auth";

export default async function Pledges() {
  const session = await auth();
  if (!session?.accessToken) return null;

  const pledges = await loadCreatorPledges(session.accessToken);

  return (
    <div>
      <PaidPledgesTable pledges={pledges} />
    </div>
  );
}
