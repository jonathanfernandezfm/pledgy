import CreateItemForm, { type CreateItemFormProps } from "@/components/forms/create-item-form";
import { type months } from "@/schemas/CreateItemSchema";
import { db } from "@/server/db";
import { type File } from "@prisma/client";
import { redirect } from "next/navigation";

export default async function Item({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
  const { id } = await params;

  const item = await db.item.findUnique({
    where: {
      id,
    },
    include: {
      files: true,
    },
  });

  if (!item) {
    redirect("/creator/items");
  }

  const props: CreateItemFormProps = {
    item: {
      id: item.id,
      values: {
        campaign: item.campaign!,
        description: item.description ?? undefined,
        endDate: item.endDate ?? undefined,
        files: [],
        images: [],
        month: item.month as (typeof months)[number],
        startDate: item.startDate ?? undefined,
        title: item.title ?? undefined,
        year: item.year ?? undefined,
        status: item.status ?? "draft",
      },
      files: (item?.files as File[])?.filter((file) => file.type === "file"),
      images: (item?.files as File[])?.filter((file) => file.type === "image"),
    },
  };

  return (
    <div>
      <CreateItemForm item={props.item} />
    </div>
  );
}
