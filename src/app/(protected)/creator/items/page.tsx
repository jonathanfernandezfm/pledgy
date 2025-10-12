import { Breadcrumb } from "@/components/breadcrum";
import { CreatorItemsList } from "@/components/tables/creator-items-list";
import { Button } from "@/components/ui/button";
import { validateSession } from "@/lib/auth";
import { db } from "@/server/db";
import { Plus } from "lucide-react";
import Link from "next/link";

export default async function Items() {
  const session = await validateSession();

  const items = await db.item.findMany({
    where: {
      userId: session.user.id,
    },
    include: {
      files: {
        orderBy: { order: "asc" },
      },
      collections: {
        select: {
          id: true,
        },
      },
    },
  });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <Breadcrumb items={[{ label: "Items", href: "" }]} />
        <Button asChild size="sm">
          <Link href="/creator/items/create">
            <Plus className="mr-2 h-4 w-4" />
            Create Item
          </Link>
        </Button>
      </div>
      <h1 className="mb-6 text-2xl font-bold">Items</h1>
      <CreatorItemsList items={items} />
    </div>
  );
}
