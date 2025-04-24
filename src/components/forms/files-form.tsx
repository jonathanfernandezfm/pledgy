"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { useUpload } from "@/hooks/use-upload";
import { cn } from "@/lib/utils";
import { type CreateItemSchema } from "@/schemas/CreateItemSchema";
import { closestCenter, DndContext, type DragEndEvent, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove, rectSortingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { type File as FilePrisma } from "@prisma/client";
import { DialogTitle } from "@radix-ui/react-dialog";
import { Eye, FileText, GripVertical, Loader2, Upload, X } from "lucide-react";
import { useCallback, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import { type UseFormReturn } from "react-hook-form";
import { type z } from "zod";

interface FileUploaderProps {
  files: (File | FilePrisma)[];
  setFiles: React.Dispatch<React.SetStateAction<(File | FilePrisma)[]>>;
  form: UseFormReturn<z.infer<typeof CreateItemSchema>>;
}

interface SortableFileItemProps {
  file: File | FilePrisma;
  id: string;
  onRemove: (id: string) => void;
  onUploadCompleted: (key: string) => void;
}

// Generate a stable ID for File objects
function getFileId(file: File, index: number): string {
  return `file-${file.name}-${file.size}-${index}`;
}

// Ensure each item has a stable ID
function ensureItemId(item: File | FilePrisma, index: number): string {
  if (item instanceof File) {
    return getFileId(item, index);
  }
  return item.id;
}

function SortableFileItem({ file, id, onRemove, onUploadCompleted }: SortableFileItemProps) {
  const { upload, uploading, progress } = useUpload("/api/files/upload", onUploadCompleted, { isImage: false });

  useEffect(() => {
    if (!uploading && file && file instanceof File) {
      void upload(file);
    }
  }, [file]);

  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  // Get file extension
  const extension = file.name.split(".").pop()?.toUpperCase() ?? "FILE";
  const lastModified = file instanceof File ? new Date(file.lastModified).toLocaleString() : file.createdAt;

  return (
    <div ref={setNodeRef} style={style} className="group relative mb-2 flex items-center gap-2 rounded-md bg-muted/40 p-2">
      <div {...attributes} {...listeners} className="cursor-grab touch-none">
        <GripVertical className="h-5 w-5 text-muted-foreground" />
      </div>
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-muted">
        {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <FileText className="h-5 w-5 text-muted-foreground" />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{file.name}</p>
        <div className="flex items-center gap-2">
          <span className="rounded-sm bg-muted px-1.5 py-0.5 text-xs">{extension}</span>
          <span className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</span>
        </div>
      </div>
      <div className="flex items-center gap-1">
        {uploading ? (
          <p className="absolute right-4 text-muted-foreground">{progress}%</p>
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
                      <div>{file.name}</div>
                      <div className="font-medium">Type:</div>
                      <div>{file.type || "Unknown"}</div>
                      <div className="font-medium">Size:</div>
                      <div>{(file.size / 1024).toFixed(1)} KB</div>
                      <div className="font-medium">Last Modified:</div>
                      <div>{new Date(lastModified).toLocaleString()}</div>
                    </div>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
            <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 transition-opacity group-hover:opacity-100" onClick={() => onRemove(id)}>
              <X className="h-4 w-4" />
              <span className="sr-only">Remove</span>
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
export default function FileUploader({ files, setFiles, form }: FileUploaderProps) {
  const itemIds = files.map((item, index) => ensureItemId(item, index));

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      setFiles((prev) => [...prev, ...acceptedFiles]);
    },
    [setFiles],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
  });

  const handleUploadCompleted = (key: string) => {
    form.setValue("files", [...form.getValues("files"), key], { shouldDirty: true });
  };

  const removeFile = (id: string) => {
    setFiles((prev) => {
      const index = itemIds.indexOf(id);
      if (index === -1) return prev;
      return prev.filter((_, i) => i !== index);
    });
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

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setFiles((items) => {
        const oldIndex = itemIds.indexOf(active.id.toString());
        const newIndex = itemIds.indexOf(over.id.toString());

        if (oldIndex !== -1 && newIndex !== -1) {
          return arrayMove(items, oldIndex, newIndex);
        }
        return items;
      });
    }
  };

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
            <p className="text-xs text-muted-foreground">Supports: PDF, DOC, DOCX, XLS, XLSX, etc. (Max 10MB each)</p>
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
                  {files.map((file, index) => (
                    <SortableFileItem key={itemIds[index]} id={itemIds[index] ?? ""} file={file} onRemove={removeFile} onUploadCompleted={handleUploadCompleted} />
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
