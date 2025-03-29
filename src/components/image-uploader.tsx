"use client";

import { TooltipWrapper } from "@/components/tooltip-wrapper";
import { Button } from "@/components/ui/button";
import { useUpload } from "@/hooks/use-upload";
import { cn } from "@/lib/utils";
import { Loader2, Star, Trash2 } from "lucide-react";
import Image from "next/image";
import React, { useEffect, useMemo } from "react";

interface FileUploadProps {
  file: File;
  selectedImage?: string;
  onRemove: () => void;
  onCompleted: (key: string) => void;
  handleSelect: (image: string) => void;
}

const ImageUploader: React.FC<FileUploadProps> = ({ onRemove, onCompleted, handleSelect, file, selectedImage }) => {
  const { upload, uploading, progress } = useUpload("/api/files/upload", onCompleted, { isImage: true });

  useEffect(() => {
    if (!uploading) {
      void upload(file);
    }
  }, [file]);

  const imageUrl = useMemo(() => URL.createObjectURL(file), [file]);

  return (
    <div className="flex max-w-[300px] flex-1 items-center gap-2">
      <div className="group relative max-w-[300px] flex-1">
        {uploading && <Loader2 size={40} className="absolute left-1 top-1 animate-spin" />}
        <TooltipWrapper label="Mark as default">
          <Button
            type="button"
            className={cn("absolute left-1 top-1 items-center gap-2 opacity-0 transition-opacity focus:opacity-100 group-hover:opacity-100", selectedImage === file.name && "opacity-100")}
            variant={"outline"}
            size="icon"
            onClick={() => {
              handleSelect(file.name);
            }}
          >
            <Star fill={selectedImage === file.name ? "#f5ec42" : "none"} />
          </Button>
        </TooltipWrapper>
        <Image src={imageUrl} width={200} height={200} alt={file.name} className="h-[200px] w-full min-w-[200px] object-cover"></Image>
        <Button type="button" className="invisible absolute right-1 top-1 items-center gap-2 group-hover:visible" variant="ghost" size="icon" onClick={onRemove}>
          <Trash2 />
        </Button>
        {uploading && <div className={cn("absolute left-0 top-0 -z-10 h-full rounded-l-xl bg-background-2 transition-all", progress === 100 && "rounded-xl")} style={{ width: `${progress}%` }}></div>}
      </div>
    </div>
  );
};

export default ImageUploader;
