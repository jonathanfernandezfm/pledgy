import { Breadcrumb } from "@/components/breadcrum";
import { ItemDetails } from "@/components/item-details";
import { Button } from "@/components/ui/button";
import { db } from "@/server/db";
import { Pencil } from "lucide-react";
import Link from "next/link";

export default async function ItemPage({ params }: { params: Promise<{ itemId: string }> }) {
  const { itemId } = await params;

  // TODO FILE ACCESS

  const item = await db.item.findUnique({
    where: {
      id: itemId,
    },
    include: {
      files: {
        orderBy: { order: "asc" },
      },
    },
  });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <Breadcrumb
          items={[
            { label: "Items", href: "/creator/items" },
            { label: "Preview", href: "/creator/items" },
            { label: item?.title ?? "Item", href: "" },
          ]}
        />
        <div className="flex gap-2">
          <Button type="submit" form="create-item-form" asChild>
            <Link href={`/creator/items/${itemId}`}>
              <Pencil />
              Edit
            </Link>
          </Button>
        </div>
      </div>
      <div className="p-6 pt-0">
        <div className="mt-6">{item && <ItemDetails item={item} />}</div>
      </div>
    </div>
  );
}
