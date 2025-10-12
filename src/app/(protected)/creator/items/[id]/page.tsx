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
      collections: {
        select: {
          id: true,
        },
      },
    },
  });

  if (!item) {
    redirect("/creator/items");
  }

  const collections = item.campaign
    ? await db.collection.findMany({
        where: {
          campaign: {
            patreonId: item.campaign,
            userId: item.userId,
          },
        },
        select: {
          id: true,
          name: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      })
    : [];

  return <CreateItemForm item={item} collections={collections} />;
}
