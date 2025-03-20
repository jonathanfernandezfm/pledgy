"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FileImageIcon } from "lucide-react";
import React, { useRef } from "react";

interface FileUploadProps {
  onFileSelected: (images: File[]) => void;
  label?: string;
  accept?: string;
}

const FileUpload: React.FC<FileUploadProps> = ({
  onFileSelected,
  label,
  accept,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files) return;

    const files = Array.from(event.target.files);
    if (files) {
      onFileSelected(files);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div>
      <Input
        type="file"
        accept={accept ?? "*"}
        onChange={handleFileSelect}
        style={{ display: "none" }}
        ref={fileInputRef}
        id="image-upload"
        multiple
      />
      <Button variant="outline" onClick={triggerFileInput} type="button">
        <FileImageIcon className="mr-2 h-4 w-4" />
        {label ?? "Upload Image"}
      </Button>
    </div>
  );
};

export default FileUpload;
