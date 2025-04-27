import CreateItemForm from "@/components/forms/create-item-form";
import { db } from "@/server/db";
import { redirect } from "next/navigation";

export default async function Item({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
  const { id } = await params;

  const item = await db.item.findUnique({
    where: {
      id,
    },
    include: {
      files: {
        orderBy: { order: "asc" },
      },
    },
  });

  if (!item) {
    redirect("/creator/items");
  }

  return <CreateItemForm item={item} />;
}
