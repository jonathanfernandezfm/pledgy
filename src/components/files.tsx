"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { type File } from "@prisma/client";
import { Package, Trash2 } from "lucide-react";
import React from "react";

interface ImagesProps {
  files?: File[];
}

const Files: React.FC<ImagesProps> = ({ files }: ImagesProps) => {
  if (!files) return null;

  return (
    <>
      {files?.map((file, index) => (
        <Card key={file.id} className="relative z-10 flex h-[150px] w-[150px] items-center justify-center">
          <CardContent className="group flex flex-col items-center gap-4 overflow-hidden p-4 text-center">
            <Package size={40} />
            <div>
              <p className="max-w-[120px] overflow-hidden text-ellipsis whitespace-nowrap text-sm">{file.name}</p>
              <p className="text-xs">{(file.size / 1000000).toFixed(2)} MB</p>
            </div>
            <Button type="button" className="invisible absolute right-1 top-1 items-center gap-2 group-hover:visible" variant="ghost" size="icon">
              <Trash2 />
            </Button>
          </CardContent>
        </Card>
      ))}
    </>
  );
};

export default Files;
