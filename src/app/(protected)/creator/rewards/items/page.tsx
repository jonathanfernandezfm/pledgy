import { ItemsTable } from "@/components/tables/items-table";
import { Button } from "@/components/ui/button";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import Link from "next/link";

export default async function Items() {
  const session = await auth();

  const items = await db.item.findMany({
    where: {
      userId: session?.user.id,
    },
    include: {
      files: true,
    },
  });

  return (
    <div>
      <Button asChild>
        <Link href={"/creator/rewards/items/new"}>Add Item</Link>
      </Button>
      <ItemsTable items={items} />
    </div>
  );
}
