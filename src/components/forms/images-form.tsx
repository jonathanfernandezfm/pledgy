"use client";

import FileUpload from "@/components/file-upload";
import { Button } from "@/components/ui/button";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { ScrollArea } from "@/components/ui/scroll-area";
import { type CreateItemSchema } from "@/schemas/CreateItemSchema";
import { Trash2 } from "lucide-react";
import Image from "next/image";
import { type UseFormReturn } from "react-hook-form";
import { type z } from "zod";

export default function ImagesForm({
  form,
}: {
  form: UseFormReturn<z.infer<typeof CreateItemSchema>, any, undefined>;
}) {
  return (
    <div className="flex-1">
      <FormField
        control={form.control}
        name="images"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Images</FormLabel>
            <FormControl>
              <FileUpload
                onFileSelected={(files: File[]) => {
                  field.onChange(field.value.concat(files));
                }}
                accept="image/*"
              />
            </FormControl>
            <ScrollArea className="h-[400px] w-full rounded-md border p-4">
              <div className="flex flex-wrap gap-2">
                {field.value.map((file: File, index) => (
                  <div
                    key={file.name + index}
                    className="flex items-center gap-2"
                  >
                    <div className="group relative">
                      <Image
                        src={URL.createObjectURL(file)}
                        width={200}
                        height={200}
                        alt={file.name}
                        className="h-[200px] w-[200px] object-cover"
                      ></Image>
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
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
