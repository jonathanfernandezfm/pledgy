import { DataTable } from "@/components/table";
import { loadPledges } from "@/lib/patreon";
import { auth } from "@/server/auth";

export default async function Pledges() {
  const session = await auth();
  if (!session?.accessToken) return null;

  const pledges = await loadPledges(session.accessToken);

  return (
    <div>
      <DataTable />
    </div>
  );
}
