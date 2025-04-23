"use client";

import createItem from "@/actions/create-item";
import editItem from "@/actions/edit-item";
import FileUploader from "@/components/forms/files-form";
import ImageUploader from "@/components/forms/images-form";
import ItemInfoForm from "@/components/forms/item-info-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { useUserState } from "@/providers/user-provider";
import { CreateItemSchema } from "@/schemas/CreateItemSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { type File as FilePrisma } from "@prisma/client";
import Link from "next/link";
import { redirect } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { type z } from "zod";

export interface CreateItemFormProps {
  item?: {
    id: string;
    values: z.infer<typeof CreateItemSchema>;
    files: FilePrisma[];
    images: FilePrisma[];
  };
}

export default function CreateItemForm({ item }: CreateItemFormProps) {
  const [isPending, startTransition] = useTransition();
  const [images, setImages] = useState<File[]>([]);
  const [files, setFiles] = useState<File[]>([]);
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
      images: item?.images.map((image) => image.key) ?? [],
      files: item?.files.map((file) => file.key) ?? [],
      campaign: item?.values?.campaign ?? campaign ?? "",
    },
  });

  async function onSubmit(values: z.infer<typeof CreateItemSchema>) {
    startTransition(async () => {
      const result = item ? await editItem(item.id, values) : await createItem(values);

      if (result.success && !item) {
        if (!item) redirect("/creator/items");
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

  console.log(item?.images);
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <Card className="rounded-md bg-background-2">
          <CardContent className="flex items-center justify-end gap-2 p-2">
            <Button type="button" variant="secondary" asChild>
              <Link href="/creator/items">Cancel</Link>
            </Button>
            <Button type="submit" disabled={isPending || !form.formState.isDirty}>
              Submit
            </Button>
          </CardContent>
        </Card>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="space-y-6">
            <ImageUploader images={images} imagesExisting={item?.images ?? []} setImages={setImages} form={form} />
            <FileUploader files={files} setFiles={setFiles} form={form} />
          </div>
          <ItemInfoForm form={form} />
        </div>
      </form>
    </Form>
  );
}
