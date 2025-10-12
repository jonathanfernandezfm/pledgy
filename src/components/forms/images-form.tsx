"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { getFileId, type UploadStatus, useUpload } from "@/hooks/use-upload";
import { cn, formatFileSize, getImagesLink } from "@/lib/utils";
import { type CreateItemSchema } from "@/schemas/CreateItemSchema";
import { closestCenter, DndContext, type DragEndEvent, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove, rectSortingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { type File as FilePrisma } from "@prisma/client";
import { CheckCircle2, GripVertical, Loader2, Maximize2, Upload, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { useDropzone } from "react-dropzone";
import { type UseFormReturn } from "react-hook-form";
import { type z } from "zod";

interface ImageUploaderProps {
  images: (File | Partial<FilePrisma>)[];
  setImages: React.Dispatch<React.SetStateAction<(File | Partial<FilePrisma>)[]>>;
  setStatus?: React.Dispatch<React.SetStateAction<string>>;
  form: UseFormReturn<z.infer<typeof CreateItemSchema>>;
  itemId?: string;
  maxFileSize?: number;
}

interface SortableImageItemProps {
  file?: File | Partial<FilePrisma>;
  id: string;
  uploadStatus?: UploadStatus;
  onRemove: (file: File | Partial<FilePrisma>) => void;
}

function SortableImageItem({ file, id, uploadStatus, onRemove }: SortableImageItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const [preview, setPreview] = useState<string>("");

  useState(() => {
    let objectUrl = "";

    if (file instanceof File) {
      objectUrl = URL.createObjectURL(file);
      setPreview(objectUrl);

      return () => URL.revokeObjectURL(objectUrl);
    } else {
      setPreview(getImagesLink(file?.url));
    }
  });

  const fileName = file instanceof File ? file.name : file!.name;
  const fileSize = file instanceof File ? file.size : file!.size;

  return (
    <div ref={setNodeRef} style={style} className="group relative aspect-square rounded-md bg-muted/40">
      <div className="absolute inset-0 overflow-hidden rounded-md">
        <Image src={preview || "/placeholder.svg"} alt={fileName ?? "Item image"} className="h-full w-full object-cover" fill />
      </div>

      {uploadStatus && uploadStatus.status !== "success" && (
        <div className="absolute inset-0 flex items-center justify-center rounded-md bg-black/50">
          {uploadStatus.status === "uploading" && (
            <div className="text-center text-white">
              <Loader2 className="mx-auto mb-2 h-8 w-8 animate-spin" />
              <div className="text-sm">{Math.round(uploadStatus.progress ?? 0)}%</div>
            </div>
          )}
          {uploadStatus.status === "error" && (
            <div className="text-center text-red-400">
              <X className="mx-auto mb-2 h-8 w-8" />
              <div className="text-sm">Upload failed</div>
            </div>
          )}
        </div>
      )}

      <div className="absolute inset-0 flex items-center justify-center rounded-md bg-black/30 opacity-0 transition-opacity group-hover:opacity-100">
        <div className="flex gap-1">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="secondary" size="icon" className="h-8 w-8 rounded-full">
                <Maximize2 className="h-4 w-4" />
                <span className="sr-only">Preview</span>
              </Button>
            </DialogTrigger>
            <DialogTitle hidden>Preview</DialogTitle>
            <DialogContent className="max-w-3xl">
              <div className="relative aspect-square w-full">
                <Image src={preview || "/placeholder.svg"} alt={fileName ?? "Item image"} className="h-full w-full object-contain" fill />
              </div>
              <div className="mt-2 text-center text-sm">
                {fileName} ({(Number(fileSize ?? 0) / 1024).toFixed(1)} KB)
                {uploadStatus && (
                  <span className="ml-2">
                    {uploadStatus.status === "success" && (
                      <span className="inline-flex items-center text-green-500">
                        <CheckCircle2 className="mr-1 h-3 w-3" /> Uploaded
                      </span>
                    )}
                    {uploadStatus.status === "uploading" && (
                      <span className="inline-flex items-center text-blue-500">
                        <Loader2 className="mr-1 h-3 w-3 animate-spin" /> Uploading {Math.round(uploadStatus.progress ?? 0)}%
                      </span>
                    )}
                  </span>
                )}
              </div>
            </DialogContent>
          </Dialog>

          <Button
            variant="destructive"
            size="icon"
            type="button"
            className="h-8 w-8 rounded-full"
            onClick={(e) => {
              e.stopPropagation();
              if (file) {
                onRemove(file);
              }
            }}
          >
            <X className="h-4 w-4" />
            <span className="sr-only">Remove</span>
          </Button>
        </div>
      </div>

      {uploadStatus && uploadStatus.status === "success" && (
        <div className="absolute right-1 top-1 rounded-full bg-green-500 p-1">
          <CheckCircle2 className="h-3 w-3 text-white" />
        </div>
      )}

      <div {...attributes} {...listeners} className="absolute left-0 top-0 cursor-grab touch-none p-1">
        <div className="rounded-full bg-background/80 p-1">
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </div>
      </div>
    </div>
  );
}

export default function ImageUploader({ images, setImages, setStatus, form, itemId, maxFileSize }: ImageUploaderProps) {
  const { uploadFileParts, uploadStatuses, clearUploadStatus } = useUpload("/api/images/upload", { isImage: true });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const processUploads = async () => {
      for (const image of images) {
        if (image instanceof File) {
          const fileId = getFileId(image);

          try {
            uploadFileParts(image, { itemId })
              .then((result) => {
                if (!result?.key) return;
                // Replace the File object with the ItemImage result
                setImages((prev) => prev.map((prevItem) => (prevItem instanceof File && getFileId(prevItem) === fileId ? result : prevItem)));
                form.setValue("images", [...form.getValues("images"), result.key as string], { shouldDirty: true, shouldValidate: true });
              })
              .catch((error) => {
                console.error("Upload failed:", error);
                setImages((prev) => prev.filter((prevItem) => !(prevItem instanceof File && getFileId(prevItem) === fileId)));
                clearUploadStatus(fileId);
                form.setError("images", { type: "manual", message: "Upload failed" });
              });
          } catch (error) {
            // Error is already handled in the hook
            console.error("Failed to process upload:", error);
          }
        }
      }
    };

    void processUploads();
  }, [images, uploadFileParts, setImages]);

  useEffect(() => {
    if (!images.some((i) => i instanceof File)) {
      form.setValue(
        "images",
        images.filter((image): image is Partial<FilePrisma> => "key" in image).map((prevItem) => prevItem.key!),
      );
    }
  }, [images]);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      setError(null);
      if (maxFileSize !== -1) {
        const tooLarge = acceptedFiles.find((file) => maxFileSize && file.size > maxFileSize);
        if (tooLarge) {
          setError(`Your subscription does not allow bigger files than ${(maxFileSize! / (1024 * 1024 * 1024)).toFixed(1)} GB. '${tooLarge.name}' is too large.`);
          return;
        }
      }
      if (images.some((item) => acceptedFiles.some((file) => (item as Partial<FilePrisma>).id === getFileId(file)))) return;
      setImages((prev) => [...prev, ...acceptedFiles]);
      setStatus?.("draft");
    },
    [images, maxFileSize],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".jpeg", ".jpg", ".png", ".gif"],
    },
  });

  const removeImage = (file: File | Partial<FilePrisma>) => {
    const id = file instanceof File ? getFileId(file) : file.id;
    if (!id) return;

    setImages((prev) => {
      const index = itemIds.indexOf(id);
      if (index === -1) return prev;
      return prev.filter((_, i) => i !== index);
    });

    form.setValue(
      "images",
      form.getValues("images").filter((image) => image !== (file as Partial<FilePrisma>).key),
      { shouldDirty: true, shouldValidate: true },
    );
    clearUploadStatus(id);
  };

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setImages((items) => {
        const oldIndex = itemIds.indexOf(active.id.toString());
        const newIndex = itemIds.indexOf(over.id.toString());

        if (oldIndex !== -1 && newIndex !== -1) {
          form.setValue("images", arrayMove(form.getValues("images"), oldIndex, newIndex), { shouldDirty: true, shouldValidate: true });
          return arrayMove(items, oldIndex, newIndex);
        }
        return items;
      });
    }
  };

  const itemIds = images.map((item) => (item instanceof File ? getFileId(item) : item.id!));

  return (
    <div>
      <h3 className="mb-2 text-sm font-medium">Images</h3>
      <div className="space-y-4">
        <div
          {...getRootProps()}
          className={cn(
            "cursor-pointer rounded-lg border-2 border-dashed p-6 text-center transition-colors",
            isDragActive ? "border-primary/50 bg-primary/5" : "border-muted-foreground/25 hover:border-primary/50 hover:bg-primary/5",
          )}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center gap-1">
            <Upload className="mb-2 h-8 w-8 text-muted-foreground" />
            <p className="text-sm font-medium">Drag & drop images here, or click to select files</p>
            <p className="text-sm font-medium text-muted-foreground">Files upload automatically before saving</p>
            <p className="text-xs text-muted-foreground">Supports: JPG, PNG, GIF {maxFileSize !== -1 && <>(Max {formatFileSize(BigInt(maxFileSize!))} each)</>}</p>
            {error && <span className="mt-1 text-xs text-red-500">{error}</span>}
          </div>
        </div>
        {images.length > 0 && (
          <div className="mt-4">
            <h4 className="mb-2 text-sm font-medium">
              {images.length} {images.length === 1 ? "image" : "images"} selected
            </h4>
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={itemIds} strategy={rectSortingStrategy}>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {images.map((item) => {
                    const id = item instanceof File ? getFileId(item) : item.id;
                    const uploadStatus = item instanceof File ? uploadStatuses[id!] : undefined;

                    return <SortableImageItem key={id} id={id!} file={item} uploadStatus={uploadStatus} onRemove={removeImage} />;
                  })}
                </div>
              </SortableContext>
            </DndContext>
          </div>
        )}
      </div>
    </div>
  );
}
