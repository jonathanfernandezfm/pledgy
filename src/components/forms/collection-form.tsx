"use client";

import { createCollection } from "@/actions/create-collection";
import { editCollection } from "@/actions/edit-collection";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { getFileId, useUpload } from "@/hooks/use-upload";
import { cn } from "@/lib/utils";
import { CreateCollectionSchema } from "@/schemas/CreateCollectionSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { type Collection } from "@prisma/client";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useCallback, useEffect, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Loader2, Upload, X } from "lucide-react";
import { useDropzone } from "react-dropzone";

type CollectionFormProps = {
  collection?: Collection;
};

export function CollectionForm({ collection }: CollectionFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [coverUploadId, setCoverUploadId] = useState<string | null>(null);
  const { uploadFileParts, uploadStatuses, clearUploadStatus } = useUpload("/api/images/upload", { isImage: true });
  const [coverPreview, setCoverPreview] = useState<string>(collection?.image ?? "");
  const [uploadError, setUploadError] = useState<string | null>(null);

  const form = useForm<z.infer<typeof CreateCollectionSchema>>({
    resolver: zodResolver(CreateCollectionSchema),
    defaultValues: {
      name: collection?.name ?? "",
      description: collection?.description ?? "",
      image: collection?.image ?? "",
    },
  });

  const imageValue = form.watch("image");

  useEffect(() => {
    setCoverPreview(imageValue ?? "");
  }, [imageValue]);

  const isUploadingCover = coverUploadId ? uploadStatuses[coverUploadId]?.status === "uploading" : false;
  const uploadProgress = coverUploadId ? uploadStatuses[coverUploadId]?.progress ?? 0 : 0;

  const uploadCoverFile = useCallback(
    async (file: File) => {
      const fileId = getFileId(file);
      setCoverUploadId(fileId);
      setUploadError(null);

      try {
        const result = await uploadFileParts(file, { noSave: true });

        if (!result?.url) {
          throw new Error("Upload failed");
        }

        form.setValue("image", result.url, { shouldDirty: true, shouldValidate: true });
        setCoverPreview(result.url);
        toast({
          title: "Cover image uploaded",
          description: "We saved the image and filled the URL for you.",
        });
      } catch (error) {
        console.error(error);
        setUploadError("We couldn't upload the image. Please try again.");
        toast({
          title: "Upload failed",
          description: "We couldn't upload the image. Please try again.",
          variant: "destructive",
        });
      } finally {
        clearUploadStatus(fileId);
        setCoverUploadId(null);
      }
    },
    [clearUploadStatus, form, toast, uploadFileParts],
  );

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const [firstFile] = acceptedFiles;
      if (!firstFile) return;
      await uploadCoverFile(firstFile);
    },
    [uploadCoverFile],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".jpeg", ".jpg", ".png", ".gif"],
    },
    multiple: false,
  });

  const onSubmit = (values: z.infer<typeof CreateCollectionSchema>) => {
    startTransition(async () => {
      const action = collection ? editCollection(collection.id, values) : createCollection(values);
      const result = await action;

      if (!result.success) {
        toast({
          title: "Something went wrong",
          description: result.error ?? "Please try again.",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Success",
        description: `Collection ${collection ? "updated" : "created"} successfully.`,
      });
      router.push("/creator/collections");
    });
  };

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{collection ? "Edit collection" : "Create a collection"}</h1>
        <p className="text-sm text-muted-foreground">
          {collection ? "Update the information for this collection." : "Group items together to curate themed experiences for your patrons."}
        </p>
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 rounded-lg border bg-card p-6 shadow-sm">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input placeholder="Enter collection name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Textarea placeholder="What is this collection about?" className="min-h-[120px]" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="image"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Cover image</FormLabel>
                <FormControl>
                  <div className="space-y-4">
                    <div
                      {...getRootProps()}
                      className={cn(
                        "cursor-pointer rounded-lg border-2 border-dashed p-6 text-center transition-colors",
                        isDragActive ? "border-primary/50 bg-primary/5" : "border-muted-foreground/25 hover:border-primary/50 hover:bg-primary/5",
                      )}
                    >
                      <input {...getInputProps()} />
                      <div className="flex flex-col items-center gap-2 text-sm">
                        <Upload className="h-8 w-8 text-muted-foreground" />
                        <span className="font-medium">Drag & drop an image here, or click to select one</span>
                        <span className="text-xs text-muted-foreground">Supports JPG, PNG, GIF. Square images look best.</span>
                        {uploadError && <span className="text-xs text-destructive">{uploadError}</span>}
                      </div>
                    </div>

                    <div className="relative aspect-square w-40 overflow-hidden rounded-lg border bg-muted">
                      {coverPreview ? (
                        <Image src={coverPreview} alt="Collection cover" fill className="object-cover" sizes="160px" />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm text-muted-foreground">No image selected</div>
                      )}
                      {(isUploadingCover || coverUploadId) && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 text-white">
                          <Loader2 className="h-5 w-5 animate-spin" />
                          <span className="mt-2 text-xs">Uploading {uploadProgress}%</span>
                        </div>
                      )}
                      {coverPreview && !isUploadingCover && (
                        <button
                          type="button"
                          onClick={() => {
                            setCoverPreview("");
                            setUploadError(null);
                            field.onChange("");
                          }}
                          className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white transition hover:bg-black/80"
                        >
                          <X className="h-3.5 w-3.5" />
                          <span className="sr-only">Remove image</span>
                        </button>
                      )}
                    </div>

                    <Input
                      placeholder="https://..."
                      value={field.value ?? ""}
                      onChange={(event) => {
                        setUploadError(null);
                        field.onChange(event.target.value);
                      }}
                      disabled={isUploadingCover}
                    />
                  </div>
                </FormControl>
                <p className="text-xs text-muted-foreground">Upload directly or paste a hosted image URL. Square images look best.</p>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex justify-end gap-2">
            <Button variant="outline" type="button" onClick={() => router.back()} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : collection ? "Save changes" : "Create collection"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
