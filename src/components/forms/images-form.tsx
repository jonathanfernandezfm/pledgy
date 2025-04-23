"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useUpload } from "@/hooks/use-upload";
import { cn, getImageLink } from "@/lib/utils";
import { type CreateItemSchema } from "@/schemas/CreateItemSchema";
import { closestCenter, DndContext, type DragEndEvent, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove, rectSortingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { type File as FilePrisma } from "@prisma/client";
import { GripVertical, Maximize2, Upload, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { useDropzone } from "react-dropzone";
import { type UseFormReturn } from "react-hook-form";
import { type z } from "zod";

interface ImageUploaderProps {
  images: File[];
  imagesExisting: FilePrisma[];
  setImages: React.Dispatch<React.SetStateAction<File[]>>;
  form: UseFormReturn<z.infer<typeof CreateItemSchema>>;
}

interface SortableImageItemProps {
  file?: File;
  fileExisting?: FilePrisma;
  index: number;
  onRemove: (index: number) => void;
  onUploadCompleted: (key: string) => void;
}

function SortableImageItem({ file, fileExisting, index, onRemove, onUploadCompleted }: SortableImageItemProps) {
  const { upload, uploading, progress } = useUpload("/api/files/upload", onUploadCompleted, { isImage: true });
  console.log(`image-${index}`, fileExisting?.name);

  console.log(fileExisting);
  useEffect(() => {
    if (!uploading && file) {
      void upload(file);
    }
  }, [file]);

  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: `image-${index}`,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const [preview, setPreview] = useState<string>("");

  useState(() => {
    const objectUrl = fileExisting ? getImageLink(fileExisting?.url) : file ? URL.createObjectURL(file) : "";
    setPreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  });

  const fileData = {
    name: fileExisting?.name ?? file?.name,
    size: fileExisting?.size ?? file?.size,
    url: fileExisting?.url ?? preview,
  };

  return (
    <div ref={setNodeRef} style={style} className="group relative aspect-square rounded-md bg-muted/40">
      <div className="absolute inset-0 overflow-hidden rounded-md">
        <Image src={preview || "/placeholder.svg"} alt={fileData.name ?? "Item image"} className="h-full w-full object-cover" fill />
        {progress}
      </div>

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
                <Image src={preview || "/placeholder.svg"} alt={fileData.name ?? "Item image"} className="h-full w-full object-contain" fill />
              </div>
              <div className="mt-2 text-center text-sm">
                {fileData.name} ({(fileData.size ?? 0 / 1024).toFixed(1)} KB)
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
              onRemove(index);
            }}
          >
            <X className="h-4 w-4" />
            <span className="sr-only">Remove</span>
          </Button>
        </div>
      </div>

      <div {...attributes} {...listeners} className="absolute left-0 top-0 cursor-grab touch-none p-1">
        <div className="rounded-full bg-background/80 p-1">
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </div>
      </div>
    </div>
  );
}

export default function ImageUploader({ images, imagesExisting, setImages, form }: ImageUploaderProps) {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    setImages((prev) => [...prev, ...acceptedFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".jpeg", ".jpg", ".png", ".gif"],
    },
  });

  const handleUploadCompleted = (key: string) => {
    form.setValue("images", [...form.getValues("images"), key]);
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setImages((items) => {
        const oldIndex = Number.parseInt(active.id.toString().split("-")[1] ?? "");
        const newIndex = Number.parseInt(over.id.toString().split("-")[1] ?? "");
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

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
            <p className="text-xs text-muted-foreground">Supports: JPG, PNG, GIF (Max 5MB each)</p>
          </div>
        </div>
        {[...imagesExisting, ...images].length > 0 && (
          <div className="mt-4">
            <h4 className="mb-2 text-sm font-medium">
              {[...imagesExisting, ...images].length} {[...imagesExisting, ...images].length === 1 ? "image" : "images"} selected
            </h4>
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={[...imagesExisting, ...images].map((_, index) => `image-${index}`)} strategy={rectSortingStrategy}>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {imagesExisting.map((image, index) => (
                    <SortableImageItem key={`image-${index}`} fileExisting={image} index={index} onRemove={removeImage} onUploadCompleted={handleUploadCompleted} />
                  ))}
                  {images.map((file, index) => (
                    <SortableImageItem
                      key={`image-${index + (imagesExisting.length - 1)}`}
                      file={file}
                      index={index + (imagesExisting.length - 1)}
                      onRemove={removeImage}
                      onUploadCompleted={handleUploadCompleted}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          </div>
        )}
      </div>
    </div>
  );
}
