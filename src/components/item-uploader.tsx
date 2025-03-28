"use client";

import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { Card } from "@/components/ui/card copy";
import { useUpload } from "@/hooks/use-upload";
import { cn } from "@/lib/utils";
import { Loader2, Package, Trash2 } from "lucide-react";
import React, { useEffect } from "react";

interface FileUploadProps {
  onRemove: () => void;
  onCompleted: (key: string) => void;
  file: File;
}

const ItemUploader: React.FC<FileUploadProps> = ({ onRemove, onCompleted, file }) => {
  const { upload, uploading, progress } = useUpload("/api/files/upload", onCompleted, { isImage: false });

  useEffect(() => {
    if (!uploading) {
      void upload(file);
    }
  }, [file]);

  return (
    <Card className="relative z-10 flex h-[150px] w-[150px] items-center justify-center">
      <CardContent className="group flex flex-col items-center gap-4 overflow-hidden p-4 text-center">
        {uploading ? <Loader2 size={40} className="animate-spin" /> : <Package size={40} />}
        <div>
          <p className="max-w-[120px] overflow-hidden text-ellipsis whitespace-nowrap text-sm">{file.name}</p>
          <p className="text-xs">{(file.size / 1000000).toFixed(2)} MB</p>
        </div>
        <Button type="button" className="invisible absolute right-1 top-1 items-center gap-2 group-hover:visible" variant="ghost" size="icon" onClick={onRemove}>
          <Trash2 />
        </Button>
        {uploading && <div className={cn("absolute left-0 top-0 -z-10 h-full rounded-l-xl bg-background-2 transition-all", progress === 100 && "rounded-xl")} style={{ width: `${progress}%` }}></div>}
      </CardContent>
    </Card>
  );
};

export default ItemUploader;
