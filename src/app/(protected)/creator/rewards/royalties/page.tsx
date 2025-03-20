import { DataTable } from "@/components/table";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function Items() {
  return (
    <div>
      <Button asChild>
        <Link href={"/creator/rewards/royalties/create"}>Create royalty</Link>
      </Button>
      <DataTable />
    </div>
  );
}
