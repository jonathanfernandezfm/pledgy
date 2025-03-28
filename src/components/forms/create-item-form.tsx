"use client";

import createItem from "@/actions/create-item";
import FilesForm from "@/components/forms/files-form";
import ImagesForm from "@/components/forms/images-form";
import ItemInfoForm from "@/components/forms/item-info-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { CreateItemSchema } from "@/schemas/CreateItemSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { type z } from "zod";

export default function CreateItemForm() {
  const [keys, setKeys] = useState<string[]>([]);
  const [isPending, startTransition] = useTransition();

  const form = useForm<z.infer<typeof CreateItemSchema>>({
    resolver: zodResolver(CreateItemSchema),
    defaultValues: {
      title: "",
      description: "",
      startDate: new Date(),
      endDate: new Date(),
      month: undefined,
      year: new Date().getFullYear(),
      images: [],
      files: [],
    },
  });

  async function onSubmit(values: z.infer<typeof CreateItemSchema>) {
    startTransition(async () => {
      await createItem(values, keys);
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
            <Button type="submit" disabled={isPending}>
              Submit
            </Button>
          </CardContent>
        </Card>
        <div className="flex flex-col gap-10 2xl:flex-row">
          <ImagesForm form={form} handleUploadCompleted={handleUploadCompleted} />
          <ItemInfoForm form={form} />
        </div>
        <hr />
        <div>
          <FilesForm form={form} handleUploadCompleted={handleUploadCompleted} />
        </div>
      </form>
    </Form>
  );
}
