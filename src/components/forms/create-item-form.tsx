"use client";

import createItem from "@/actions/create-item";
import editItem from "@/actions/edit-item";
import FilesForm from "@/components/forms/files-form";
import ImagesForm from "@/components/forms/images-form";
import ItemInfoForm from "@/components/forms/item-info-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { useUserState } from "@/providers/user-provider";
import { CreateItemSchema } from "@/schemas/CreateItemSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { type File } from "@prisma/client";
import Link from "next/link";
import { redirect } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { type z } from "zod";

export interface CreateItemFormProps {
  item?: {
    id: string;
    values: z.infer<typeof CreateItemSchema>;
    files: File[];
    images: File[];
  };
}

export default function CreateItemForm({ item }: CreateItemFormProps) {
  const [keys, setKeys] = useState<string[]>([]);
  const [isPending, startTransition] = useTransition();
  const { campaign } = useUserState();

  const form = useForm<z.infer<typeof CreateItemSchema>>({
    resolver: zodResolver(CreateItemSchema),
    defaultValues: {
      title: item?.values?.title ?? "",
      description: item?.values?.description ?? "",
      startDate: item?.values?.startDate ?? new Date(),
      endDate: item?.values?.endDate ?? new Date(),
      month: item?.values?.month ?? undefined,
      year: item?.values?.year ?? new Date().getFullYear(),
      images: [],
      files: [],
      campaign: item?.values?.campaign ?? campaign ?? "",
    },
  });

  async function onSubmit(values: z.infer<typeof CreateItemSchema>) {
    startTransition(async () => {
      const result = item ? await editItem(item.id, values, keys) : await createItem(values, keys);

      if (result.success && !item) {
        if (!item) redirect("/creator/rewards/items");
        else form.reset();
      }

      console.log(form.getValues());
      form.resetField("files");
      form.resetField("images");
      console.log(form.getValues());

      if (result.errors) {
        // TODO HANDLE ERRORS
      }
    });
  }

  const handleUploadCompleted = (key: string) => {
    setKeys((prev) => prev.concat(key));
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <Card className="rounded-md bg-background-2">
          <CardContent className="flex items-center justify-end gap-2 p-2">
            <Button type="button" variant="secondary" asChild>
              <Link href="/creator/rewards/items">Cancel</Link>
            </Button>
            <Button type="submit" disabled={isPending || !form.formState.isDirty}>
              Submit
            </Button>
          </CardContent>
        </Card>
        <div className="flex flex-col gap-10 2xl:flex-row">
          <ImagesForm images={item?.images} form={form} handleUploadCompleted={handleUploadCompleted} />
          <ItemInfoForm form={form} />
        </div>
        <hr />
        <div>
          <FilesForm files={item?.files} form={form} handleUploadCompleted={handleUploadCompleted} />
        </div>
      </form>
    </Form>
  );
}
