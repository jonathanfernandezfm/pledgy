import { ItemDetails } from "@/components/item-details";
import { db } from "@/server/db";

export default async function ItemPage({ params }: { params: Promise<{ itemId: string }> }) {
  const { itemId } = await params;

  // TODO FILE ACCESS

  const item = await db.item.findUnique({
    where: {
      id: itemId,
    },
    include: {
      files: true,
    },
  });

  return (
    <div className="p-6 pt-0">
      <div className="mt-6">{item && <ItemDetails item={item} />}</div>
    </div>
  );
}
