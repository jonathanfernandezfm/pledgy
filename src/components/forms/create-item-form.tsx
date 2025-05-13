"use client";

import editItem from "@/actions/edit-item";
import publishItem from "@/actions/publish-item";
import unpublishItem from "@/actions/unpublish-item";
import { Breadcrumb } from "@/components/breadcrum";
import FileUploader from "@/components/forms/files-form";
import ImageUploader from "@/components/forms/images-form";
import ItemInfoForm from "@/components/forms/item-info-form";
import { StatusBadge } from "@/components/status-badge";
import { TooltipWrapper } from "@/components/tooltip-wrapper";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { getMaxFileSizeFiles, getMaxFileSizeImages } from "@/lib/utils";
import { useBilling } from "@/providers/billing-provider";
import { CreateItemSchema, months } from "@/schemas/CreateItemSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { type File as FilePrisma, type Item } from "@prisma/client";
import { Download, Loader2, Upload, X } from "lucide-react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { type z } from "zod";

export interface CreateItemFormProps {
  item: Item & {
    files: FilePrisma[];
  };
}

export default function CreateItemForm({ item }: CreateItemFormProps) {
  const { data: session } = useSession();
  const { product, unlimited } = useBilling();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [isPendingPublish, startTransitionPublish] = useTransition();
  const [images, setImages] = useState<(File | Partial<FilePrisma>)[]>([]);
  const [files, setFiles] = useState<(File | Partial<FilePrisma>)[]>([]);
  const [status, setStatus] = useState<string>(item?.status ?? "draft");

  const form = useForm<z.infer<typeof CreateItemSchema>>({
    resolver: zodResolver(CreateItemSchema),
    defaultValues: {
      title: item?.title ?? "",
      description: item?.description ?? "",
      startDate: item?.startDate ?? new Date(),
      endDate: item?.endDate ?? new Date(),
      month: months[Number(item.month)] ?? undefined,
      year: item?.year ?? new Date().getFullYear(),
      images: item?.files?.filter((file) => file.type === "image").map((f) => f.key) ?? [],
      files: item?.files?.filter((file) => file.type === "file").map((f) => f.key) ?? [],
      campaign: item?.campaign ?? session?.user.creatorCampaignId ?? "",
      status: item?.status ?? "draft",
      isReward: item?.isReward ?? false,
      tier: item?.tier ?? "",
      rewardTier: item?.rewardTier ?? "",
      tags: item?.tags ?? [],
    },
  });

  useEffect(() => {
    if (item) {
      setImages(item?.files?.filter((file) => file.type === "image") || []);
      setFiles(item?.files?.filter((file) => file.type === "file") || []);
    }
  }, [item]);

  const maxFileSizeFiles = !unlimited ? getMaxFileSizeFiles(product?.name) : -1;
  const maxFileSizeImages = !unlimited ? getMaxFileSizeImages(product?.name) : -1;

  async function onSubmit(values: z.infer<typeof CreateItemSchema>) {
    startTransition(async () => {
      const result = await editItem(item.id, values);

      if (result.success && !item) {
        if (!item) redirect("/creator/items");
        else form.reset();
      }

      if (result.success && item) {
        toast({
          title: "Success",
          description: "Item updated successfully.",
        });
        redirect("/creator/items");
      }

      if (!result.success && result.errors) {
        toast({
          title: "Error",
          description: "Storage exceeded. Update your subscription or remove files.",
          variant: "destructive",
        });
      }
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

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Breadcrumb
            items={[
              { label: "Items", href: "/creator/items" },
              { label: item ? "Edit" : "Create", href: "/creator/items" },
              { label: item?.title ?? "Item", href: "" },
            ]}
          />
          <StatusBadge status={status} />
          <TooltipWrapper label="Save draft before publishing">
            <Button
              type="button"
              variant={status === "published" ? "destructive" : "default"}
              form="create-item-form"
              className="ml-4"
              onClick={() => (status === "draft" ? handlePublish() : handleUnpublish())}
              disabled={form.formState.isDirty}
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
          </TooltipWrapper>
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
              <ImageUploader images={images} setImages={setImages} form={form} itemId={item?.id} maxFileSize={maxFileSizeImages} />
              <FileUploader files={files} setFiles={setFiles} form={form} itemId={item?.id} maxFileSize={maxFileSizeFiles} />
            </div>
            <ItemInfoForm form={form} />
          </div>
        </form>
      </Form>
    </>
  );
}
