"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { getFileId, useUpload, type UploadStatus } from "@/hooks/use-upload";
import { cn, formatFileSize } from "@/lib/utils";
import { type CreateItemSchema } from "@/schemas/CreateItemSchema";
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { arrayMove, rectSortingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { type File as FilePrisma } from "@prisma/client";
import { DialogTitle } from "@radix-ui/react-dialog";
import { Eye, FileText, GripVertical, Loader2, Upload, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useDropzone } from "react-dropzone";
import { type UseFormReturn } from "react-hook-form";
import { type z } from "zod";

interface FileUploaderProps {
  files: (File | Partial<FilePrisma>)[];
  setFiles: React.Dispatch<React.SetStateAction<(File | Partial<FilePrisma>)[]>>;
  setStatus?: React.Dispatch<React.SetStateAction<string>>;
  form: UseFormReturn<z.infer<typeof CreateItemSchema>>;
  itemId?: string;
  maxFileSize?: number;
}

interface SortableFileItemProps {
  file: File | Partial<FilePrisma>;
  id: string;
  uploadStatus?: UploadStatus;
  onRemove: (file: File | Partial<FilePrisma>) => void;
}

function SortableFileItem({ file, id, uploadStatus, onRemove }: SortableFileItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  // Get file extension
  const extension = file.name?.split(".").pop()?.toUpperCase() ?? "FILE";
  const lastModified = file instanceof File ? new Date(file.lastModified).toLocaleString() : file.createdAt;
  const fileName = file instanceof File ? file.name : file.name;
  const fileSize = file instanceof File ? file.size : (file.size ?? 0);

  return (
    <div ref={setNodeRef} style={style} className="group relative mb-2 flex items-center gap-2 rounded-md bg-muted/40 p-2">
      <div {...attributes} {...listeners} className="cursor-grab touch-none">
        <GripVertical className="h-5 w-5 text-muted-foreground" />
      </div>
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-muted">
        {uploadStatus && uploadStatus.status === "uploading" ? <Loader2 className="h-5 w-5 animate-spin" /> : <FileText className="h-5 w-5 text-muted-foreground" />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{fileName}</p>
        <div className="flex items-center gap-2">
          <span className="rounded-sm bg-muted px-1.5 py-0.5 text-xs">{extension}</span>
          <span className="text-xs text-muted-foreground">{formatFileSize(BigInt(fileSize))}</span>
        </div>
      </div>
      <div className="flex items-center gap-1">
        {uploadStatus && uploadStatus.status === "uploading" ? (
          <p className="absolute right-4 text-muted-foreground">{uploadStatus.progress}%</p>
        ) : (
          <>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 transition-opacity group-hover:opacity-100">
                  <Eye className="h-4 w-4" />
                  <span className="sr-only">View details</span>
                </Button>
              </DialogTrigger>
              <DialogTitle hidden>View details</DialogTitle>
              <DialogContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-center rounded-lg bg-muted p-6">
                    <FileText className="h-16 w-16 text-muted-foreground" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-medium">File Details</h3>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="font-medium">Name:</div>
                      <div>{fileName}</div>
                      <div className="font-medium">Type:</div>
                      <div>{file.type ?? "Unknown"}</div>
                      <div className="font-medium">Size:</div>
                      <div>{formatFileSize(BigInt(fileSize))}</div>
                      <div className="font-medium">Last Modified:</div>
                      <div>{lastModified ? new Date(lastModified).toLocaleString() : ""}</div>
                    </div>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
            <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 transition-opacity group-hover:opacity-100" onClick={() => onRemove(file)}>
              <X className="h-4 w-4" />
              <span className="sr-only">Remove</span>
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
export default function FileUploader({ files, setFiles, setStatus, form, itemId, maxFileSize }: FileUploaderProps) {
  const { uploadFileParts, uploadStatuses, clearUploadStatus } = useUpload("/api/files/upload", { isImage: false });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const processUploads = async () => {
      for (const item of files) {
        if (item instanceof File) {
          const fileId = getFileId(item);

          try {
            uploadFileParts(item, { itemId })
              .then((result) => {
                if (!result?.key) return;
                // Replace the File object with the ItemImage result
                result.size = BigInt(item.size);
                setFiles((prev) => prev.map((prevItem) => (prevItem instanceof File && getFileId(prevItem) === fileId ? result : prevItem)));
                form.setValue("files", [...form.getValues("files"), result.key as string], { shouldDirty: true, shouldValidate: true });
              })
              .catch((error) => {
                console.error("Upload failed:", error);
                setFiles((prev) => prev.filter((prevItem) => !(prevItem instanceof File && getFileId(prevItem) === fileId)));
                clearUploadStatus(fileId);
                form.setError("files", { type: "manual", message: "Upload failed" });
              });
          } catch (error) {
            // Error is already handled in the hook
            console.error("Failed to process upload:", error);
          }
        }
      }
    };

    void processUploads();
  }, [files, uploadFileParts, setFiles]);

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
      setFiles((prev) => [...prev, ...acceptedFiles]);
      setStatus?.("draft");
    },
    [setFiles, maxFileSize],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
  });

  const removeFile = (file: File | Partial<FilePrisma>) => {
    const id = file instanceof File ? getFileId(file) : file.id;
    if (!id) return;

    setFiles((prev) => {
      const index = itemIds.indexOf(id);
      if (index === -1) return prev;
      return prev.filter((_, i) => i !== index);
    });

    form.setValue(
      "files",
      form.getValues("files").filter((f) => f !== (file as Partial<FilePrisma>).key),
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
      setFiles((items) => {
        const oldIndex = itemIds.indexOf(active.id.toString());
        const newIndex = itemIds.indexOf(over.id.toString());

        if (oldIndex !== -1 && newIndex !== -1) {
          form.setValue("files", arrayMove(form.getValues("files"), oldIndex, newIndex), { shouldDirty: true, shouldValidate: true });
          return arrayMove(items, oldIndex, newIndex);
        }
        return items;
      });
    }
  };

  const itemIds = files.map((item) => (item instanceof File ? getFileId(item) : item.id!));

  return (
    <div className="">
      <h3 className="mb-2 text-sm font-medium">Files</h3>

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
            <p className="text-sm font-medium">Drag & drop files here, or click to select files</p>
            <p className="text-sm font-medium text-muted-foreground">Files upload automatically before saving</p>
            <p className="text-xs text-muted-foreground">
              Supports: PDF, DOC, DOCX, XLS, XLSX, etc. {maxFileSize !== -1 && <>(Max {maxFileSize ? (maxFileSize / (1024 * 1024 * 1024)).toFixed(1) : 1} GB each)</>}
            </p>
            {error && <span className="mt-1 text-xs text-red-500">{error}</span>}
          </div>
        </div>

        {files.length > 0 && (
          <div className="mt-4">
            <h4 className="mb-2 text-sm font-medium">
              {files.length} {files.length === 1 ? "file" : "files"} selected
            </h4>
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={itemIds} strategy={rectSortingStrategy}>
                <div className="space-y-2">
                  {files.map((item) => {
                    const id = item instanceof File ? getFileId(item) : item.id;
                    const uploadStatus = item instanceof File ? uploadStatuses[id!] : undefined;

                    return <SortableFileItem key={id} id={id!} file={item} uploadStatus={uploadStatus} onRemove={removeFile} />;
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
