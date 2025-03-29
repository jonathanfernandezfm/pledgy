"use client";

import FileUpload from "@/components/file-upload";
import Files from "@/components/files";
import ItemUploader from "@/components/item-uploader";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { ScrollArea } from "@/components/ui/scroll-area";
import { type CreateItemSchema } from "@/schemas/CreateItemSchema";
import { type File as FilePrisma } from "@prisma/client";
import { type UseFormReturn } from "react-hook-form";
import { type z } from "zod";

interface FilesFormProps {
  files?: FilePrisma[];
  form: UseFormReturn<z.infer<typeof CreateItemSchema>>;
  handleUploadCompleted: (key: string) => void;
}

export default function FilesForm({ files, form, handleUploadCompleted }: FilesFormProps) {
  return (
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
              <Files files={files} />
              {field.value.map((file: File, index) => (
                <ItemUploader key={`${file.name}-${index}`} onRemove={() => field.onChange(field.value.filter((f) => f.name !== file.name))} onCompleted={handleUploadCompleted} file={file} />
              ))}
            </div>
          </ScrollArea>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
