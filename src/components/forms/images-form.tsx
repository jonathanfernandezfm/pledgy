"use client";

import FileUpload from "@/components/file-upload";
import ImageUploader from "@/components/image-uploader";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { ScrollArea } from "@/components/ui/scroll-area";
import { type CreateItemSchema } from "@/schemas/CreateItemSchema";
import { type UseFormReturn } from "react-hook-form";
import { type z } from "zod";

export default function ImagesForm({ form, handleUploadCompleted }: { form: UseFormReturn<z.infer<typeof CreateItemSchema>, any, undefined>; handleUploadCompleted: (key: string) => void }) {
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
                  <ImageUploader key={file.name + index} onRemove={() => field.onChange(field.value.filter((f) => f.name !== file.name))} onCompleted={handleUploadCompleted} file={file} />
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
