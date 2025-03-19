import { DataTable } from "@/components/table";
import { Button } from "@/components/ui/button";
import { auth } from "@/server/auth";
import Link from "next/link";

export default async function Items() {
  const session = await auth();

  return (
    <div>
      <Button>
        <Link href={"/creator/rewards/items/new"}>Add Item</Link>
      </Button>
      <DataTable />
    </div>
  );
}
