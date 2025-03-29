"use client";

import FileUpload from "@/components/file-upload";
import ImageUploader from "@/components/image-uploader";
import Images from "@/components/images";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { ScrollArea } from "@/components/ui/scroll-area";
import { type CreateItemSchema } from "@/schemas/CreateItemSchema";
import { type File as FilePrisma } from "@prisma/client";
import { useState } from "react";
import { type UseFormReturn } from "react-hook-form";
import { type z } from "zod";

interface ImagesFormProps {
  images?: FilePrisma[];
  form: UseFormReturn<z.infer<typeof CreateItemSchema>>;
  handleUploadCompleted: (key: string) => void;
}

export default function ImagesForm({ images, form, handleUploadCompleted }: ImagesFormProps) {
  const [selectedImage, setSelectedImage] = useState<string | undefined>(form.getValues().mainImage);

  const handleSelect = (name: string) => {
    if (form.getValues().mainImage === name) {
      form.setValue("mainImage", undefined);
      setSelectedImage(undefined);
      return;
    }
    form.setValue("mainImage", name);
    setSelectedImage(name);
  };

  return (
    <div className="h-full flex-1">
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
            <ScrollArea className="h-[600px] w-full rounded-md border p-4">
              <div className="flex flex-wrap gap-2">
                <Images images={images} selectedImage={selectedImage} handleSelect={handleSelect} />
                {field.value.map((file: File, index) => (
                  <ImageUploader
                    key={file.name + index}
                    selectedImage={selectedImage}
                    handleSelect={handleSelect}
                    onRemove={() => field.onChange(field.value.filter((f) => f.name !== file.name))}
                    onCompleted={handleUploadCompleted}
                    file={file}
                  />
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
