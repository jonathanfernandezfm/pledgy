"use client";

import uploadFile from "@/actions/upload-file";
import FileUpload from "@/components/file-upload";
import ImagesForm from "@/components/forms/images-form";
import ItemInfoForm from "@/components/forms/item-info-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CreateItemSchema } from "@/schemas/CreateItemSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Package, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { type z } from "zod";

export default function CreateItemForm() {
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
    const response = await uploadFile(values);
    console.log(response);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <Card className="bg-background-2 rounded-md">
          <CardContent className="flex items-center justify-end gap-2 p-2">
            <Button type="button" variant="secondary">
              Cancel
            </Button>
            <Button type="submit">Submit</Button>
          </CardContent>
        </Card>
        <div className="flex gap-10">
          <ImagesForm form={form} />
          <ItemInfoForm form={form} />
        </div>
        <hr />
        <div>
          <FormField
            control={form.control}
            name="files"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Files</FormLabel>
                <FormControl>
                  <FileUpload
                    onFileSelected={(files: File[]) => {
                      field.onChange(field.value.concat(files));
                    }}
                    label="Upload Files"
                  />
                </FormControl>
                <ScrollArea className="h-[300px] w-full rounded-md border p-4">
                  <div className="flex flex-wrap gap-2">
                    {field.value.map((file: File, index) => (
                      <Card
                        key={file.name + index}
                        className="relative flex h-[150px] w-[150px] items-center justify-center"
                      >
                        <CardContent className="group flex flex-col items-center gap-4 p-4 text-center">
                          <Package size={40} />
                          <div>
                            <p className="max-w-[120px] overflow-hidden text-ellipsis whitespace-nowrap text-sm">
                              {file.name}
                            </p>
                            <p className="text-xs">
                              {(file.size / 1000000).toFixed(2)} MB
                            </p>
                          </div>
                          <Button
                            type="button"
                            className="invisible absolute right-1 top-1 items-center gap-2 group-hover:visible"
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              field.onChange(
                                field.value.filter((f) => f.name !== file.name),
                              );
                            }}
                          >
                            <Trash2 />
                          </Button>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </form>
    </Form>
  );
}
