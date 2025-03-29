"use client";

import { TooltipWrapper } from "@/components/tooltip-wrapper";
import { Button } from "@/components/ui/button";
import { cn, generateLink } from "@/lib/utils";
import { type File } from "@prisma/client";
import { Star, Trash2 } from "lucide-react";
import Image from "next/image";
import React, { useMemo } from "react";

interface ImagesProps {
  images?: File[];
  selectedImage?: string;
  handleSelect: (image: string) => void;
}

const Images: React.FC<ImagesProps> = ({ images, selectedImage, handleSelect }: ImagesProps) => {
  const imageSorter = (a: File, b: File) => {
    if (a.primary) return -1;
    if (selectedImage === a.name) return -1;
    if (selectedImage === b.name) return 1;
    return 0;
  };

  const imageSelected = useMemo(() => {
    const primaryImage = images?.find((image) => image.primary);
    if (selectedImage) return selectedImage;
    if (primaryImage) return primaryImage.name;
    return undefined;
  }, [selectedImage, images]);

  if (!images) return null;

  return (
    <>
      {images?.sort(imageSorter)?.map((image, index) => (
        <div className="group relative max-w-[300px] flex-1" key={image.id}>
          <TooltipWrapper label="Mark as default">
            <Button
              type="button"
              className={cn("absolute left-1 top-1 items-center gap-2 opacity-0 transition-opacity focus:opacity-100 group-hover:opacity-100", imageSelected === image.name && "opacity-100")}
              variant={"outline"}
              size="icon"
              onClick={() => {
                handleSelect(image.name);
              }}
            >
              <Star fill={imageSelected === image.name ? "#f5ec42" : "none"} />
            </Button>
          </TooltipWrapper>
          <Image src={generateLink(image.url)} alt={`Item image ${image.id} ${index}`} width={200} height={200} className="h-[200px] w-full min-w-[200px] object-cover" />
          <TooltipWrapper label="Delete image">
            <Button type="button" className="absolute right-1 top-1 items-center gap-2 opacity-0 transition-opacity focus:opacity-100 group-hover:opacity-100" variant="outline" size="icon">
              <Trash2 />
            </Button>
          </TooltipWrapper>
        </div>
      ))}
    </>
  );
};

export default Images;
