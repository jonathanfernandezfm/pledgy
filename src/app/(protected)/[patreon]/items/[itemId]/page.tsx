import { ItemDetails } from "@/components/item-details";
import { db } from "@/server/db";
import { redirect } from "next/navigation";

export default async function ItemPage({ params }: { params: Promise<{ itemId: string; patreon: string }> }) {
  const { itemId, patreon } = await params;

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

  if (!item) {
    redirect(`/${patreon}`);
  }

  return (
    <div className="p-6 pt-0">
      <div className="mt-6">{item && <ItemDetails item={item} />}</div>
    </div>
  );
}
