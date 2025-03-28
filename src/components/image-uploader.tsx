"use client";

import { Button } from "@/components/ui/button";
import { useUpload } from "@/hooks/use-upload";
import { cn } from "@/lib/utils";
import { Loader2, Trash2 } from "lucide-react";
import Image from "next/image";
import React, { useEffect, useMemo } from "react";

interface FileUploadProps {
  onRemove: () => void;
  onCompleted: (key: string) => void;
  file: File;
}

const ImageUploader: React.FC<FileUploadProps> = ({ onRemove, onCompleted, file }) => {
  const { upload, uploading, progress } = useUpload("/api/files/upload", onCompleted, { isImage: true });

  useEffect(() => {
    if (!uploading) {
      void upload(file);
    }
  }, [file]);

  const imageUrl = useMemo(() => URL.createObjectURL(file), [file]);

  return (
    <div className="flex items-center gap-2">
      <div className="group relative">
        {uploading && <Loader2 size={40} className="absolute left-1 top-1 animate-spin" />}
        <Image src={imageUrl} width={200} height={200} alt={file.name} className="h-[200px] w-[200px] object-cover"></Image>
        <Button type="button" className="invisible absolute right-1 top-1 items-center gap-2 group-hover:visible" variant="ghost" size="icon" onClick={onRemove}>
          <Trash2 />
        </Button>
        {uploading && <div className={cn("absolute left-0 top-0 -z-10 h-full rounded-l-xl bg-background-2 transition-all", progress === 100 && "rounded-xl")} style={{ width: `${progress}%` }}></div>}
      </div>
    </div>
  );
};

export default ImageUploader;
