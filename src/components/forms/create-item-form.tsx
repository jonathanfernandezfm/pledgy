"use client";

import createItem from "@/actions/create-item";
import editItem from "@/actions/edit-item";
import publishItem from "@/actions/publish-item";
import unpublishItem from "@/actions/unpublish-item";
import { Breadcrumb } from "@/components/breadcrum";
import FileUploader from "@/components/forms/files-form";
import ImageUploader from "@/components/forms/images-form";
import ItemInfoForm from "@/components/forms/item-info-form";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { useUserState } from "@/providers/user-provider";
import { CreateItemSchema } from "@/schemas/CreateItemSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { type File as FilePrisma } from "@prisma/client";
import { Download, Loader2, Upload, X } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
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
  const [isPendingPublish, startTransitionPublish] = useTransition();
  const [images, setImages] = useState<(File | Partial<FilePrisma>)[]>([]);
  const [files, setFiles] = useState<(File | Partial<FilePrisma>)[]>([]);
  const [status, setStatus] = useState<string>(item?.values.status ?? "draft");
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
      status: item?.values?.status ?? "draft",
    },
  });

  useEffect(() => {
    if (item) {
      setImages(item.images || []);
      setFiles(item.files || []);
    }
  }, [item]);

  async function onSubmit(values: z.infer<typeof CreateItemSchema>) {
    startTransition(async () => {
      const result = item ? await editItem(item.id, values) : await createItem(values);

      if (result.success && !item) {
        if (!item) redirect("/creator/items");
        else form.reset();
      }

      redirect("/creator/items");
    });
  }

  async function handlePublish() {
    startTransitionPublish(async () => {
      if (!item) return;

      const result = await publishItem({ itemId: item?.id });

      if (result.success) {
        setStatus("published");
      }
    });
  }

  async function handleUnpublish() {
    startTransitionPublish(async () => {
      if (!item) return;

      const result = await unpublishItem({ itemId: item?.id });

      if (result.success) {
        setStatus("draft");
      }
    });
  }

  console.log(item);
  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Breadcrumb
            items={[
              { label: "Items", href: "/creator/items" },
              { label: item ? "Edit" : "Create", href: "/creator/items" },
              { label: item?.values?.title ?? "Item", href: "" },
            ]}
          />
          <StatusBadge status={status} />
          <Button
            type="button"
            variant={status === "published" ? "destructive" : "default"}
            form="create-item-form"
            className="ml-4"
            onClick={() => (status === "draft" ? handlePublish() : handleUnpublish())}
          >
            {isPendingPublish ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Publishing...
              </>
            ) : status === "draft" ? (
              <>
                <Upload className="mr-2 h-4 w-4" />
                Publish
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" />
                Unpublish
              </>
            )}
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" asChild>
            <Link href="/creator/items">
              <X className="mr-2 h-4 w-4" />
              Cancel
            </Link>
          </Button>
          <Button type="submit" form="create-item-form" disabled={!form.formState.isDirty || isPending}>
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : status === "draft" ? (
              "Save draft"
            ) : (
              "Save"
            )}
          </Button>
        </div>
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" id="create-item-form">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div className="space-y-6">
              <ImageUploader images={images} setImages={setImages} form={form} itemId={item?.id} />
              <FileUploader files={files} setFiles={setFiles} form={form} itemId={item?.id} />
            </div>
            <ItemInfoForm form={form} />
          </div>
        </form>
      </Form>
    </>
  );
}
