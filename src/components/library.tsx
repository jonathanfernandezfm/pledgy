"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { parseMyUserPledges } from "@/lib/patreon";
import { getImageLink } from "@/lib/utils";
import { useUserState } from "@/providers/user-provider";
import { type File, type Item } from "@prisma/client";
import { ChevronLeft, ChevronRight, DownloadCloudIcon, DownloadIcon, Eye, FileText, Filter, ImageIcon, MoreHorizontal, Search, SlidersHorizontal } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

interface ImageCarouselProps {
  images: Array<{
    id: string;
    name: string;
    url: string;
    size: number;
  }>;
}

function ImageCarousel({ images }: ImageCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextImage = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <div className="relative aspect-square overflow-hidden rounded-lg">
      {images[currentIndex] && <Image src={getImageLink(images[currentIndex].url) || "/placeholder.svg"} alt={images[currentIndex].name} fill className="object-cover transition-opacity" />}
      {images.length > 1 && (
        <>
          <div className="absolute inset-0 flex items-center justify-between p-2">
            <Button variant="secondary" size="icon" className="h-8 w-8 rounded-full opacity-80 hover:opacity-100" onClick={prevImage}>
              <ChevronLeft className="h-4 w-4" />
              <span className="sr-only">Previous</span>
            </Button>
            <Button variant="secondary" size="icon" className="h-8 w-8 rounded-full opacity-80 hover:opacity-100" onClick={nextImage}>
              <ChevronRight className="h-4 w-4" />
              <span className="sr-only">Next</span>
            </Button>
          </div>
          <div className="absolute bottom-2 right-2 rounded-md bg-background/80 px-2 py-1 text-xs">
            {currentIndex + 1} / {images.length}
          </div>
        </>
      )}
    </div>
  );
}

export function Library({ items }: { id: string; items: (Item & { files: File[] })[] }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const { relations, pledges } = useUserState();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const campaignId = useMemo(() => searchParams.get("campaign"), [searchParams]);

  const campaign = useMemo(() => {
    if (!campaignId) return null;
    if (pledges) {
      const data = parseMyUserPledges(pledges, relations as any[]);

      return data[campaignId];
    }
  }, [pledges, relations]);

  if (!searchParams.get("campaign")) return null;

  const filteredItems = items.filter(
    (item) =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.month.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.year.toString().includes(searchQuery),
  );

  console.log(campaign);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input type="search" placeholder="Search items..." className="pl-8" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Filter className="mr-2 h-4 w-4" />
            Filter
          </Button>
          <Button variant="outline" size="sm">
            <SlidersHorizontal className="mr-2 h-4 w-4" />
            Sort
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {filteredItems.map((item) => (
          <Card key={item.id} className="relative overflow-hidden">
            <Dialog open={selectedItem === item.id} onOpenChange={(open) => setSelectedItem(open ? item.id : null)}>
              <DialogTrigger asChild>
                <Button variant="ghost" className="absolute right-2 top-2 z-10 h-8 w-8 rounded-full bg-background/80 p-0" onClick={() => setSelectedItem(item.id)}>
                  <Eye className="h-4 w-4" />
                  <span className="sr-only">View images</span>
                </Button>
              </DialogTrigger>
              <DialogTitle hidden>View images</DialogTitle>
              <DialogContent className="max-w-4xl">
                <div className="space-y-4">
                  <h2 className="text-xl font-bold">{item.title}</h2>
                  <div className="relative aspect-video">
                    <ImageCarousel images={item.files.filter((f) => f.type === "image")} />
                  </div>
                  <div className="mt-2 flex gap-2">
                    {item.files
                      .filter((f) => f.type === "image")
                      .map((image) => (
                        <div key={image.id} className="relative aspect-square flex-1 overflow-hidden rounded-md border">
                          <Image src={getImageLink(image.url) || "/placeholder.svg"} alt={image.name} fill className="object-cover" />
                        </div>
                      ))}
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            <div className="relative">
              {item.files.filter((f) => f.type === "image").length > 0 ? (
                <ImageCarousel images={item.files.filter((f) => f.type === "image")} />
              ) : (
                <div className="flex aspect-video items-center justify-center bg-muted">
                  <ImageIcon className="h-10 w-10 text-muted-foreground" />
                </div>
              )}
            </div>

            <CardContent className="p-4">
              <div className="mb-2 flex items-center justify-between">
                <Badge variant="outline" className="text-xs capitalize">
                  {item.month} {item.year}
                </Badge>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <ImageIcon className="h-3 w-3" />
                  {item.files.filter((f) => f.type === "image").length}
                  <FileText className="ml-2 h-3 w-3" />
                  {item.files.filter((f) => f.type === "file").length}
                </div>
              </div>
              <Link href={`${pathname}/items/${item.id}`}>
                <h3 className="mb-1 line-clamp-1 text-lg font-semibold">{item.title}</h3>
              </Link>
              <p className="line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
            </CardContent>

            <CardFooter className="flex justify-between p-4 pt-0">
              <div className="flex gap-2">
                <Button variant="outline" size="sm" asChild>
                  <Link href={`${pathname}/items/${item.id}`}>
                    <Eye className="mr-1 h-4 w-4" />
                    Open
                  </Link>
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      <DownloadIcon className="mr-1 h-4 w-4" />
                      Download
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>
                      <ImageIcon className="mr-2 h-4 w-4" />
                      Download Images
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <FileText className="mr-2 h-4 w-4" />
                      Download Files
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>
                      <DownloadCloudIcon className="mr-2 h-4 w-4" />
                      Download All
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      {filteredItems.length === 0 && (
        <div className="py-12 text-center">
          <ImageIcon className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-medium">No items found</h3>
          <p className="mt-2 text-sm text-muted-foreground">Try adjusting your search or filters.</p>
        </div>
      )}
    </div>
  );

  // return (
  //   <div className="space-y-4">
  //     <Card>
  //       <CardHeader className="flex flex-row items-center justify-between">
  //         <div>
  //           <h1 className="text-sm font-medium">{campaign?.campaign.name}</h1>
  //           <p className="flex items-center break-words text-xs text-muted-foreground">
  //             <Bookmark className="mr-1 inline" size={14} />
  //             {campaign?.tier.name}
  //           </p>
  //         </div>
  //         <div>
  //           <h1 className="text-sm font-medium">Subscribed for {campaign?.pledge.monthsAsPatron} month</h1>
  //           {campaign?.pledge.startDate && <p className="break-words text-xs text-muted-foreground">Since {format(campaign?.pledge.startDate, "PPP")}</p>}
  //         </div>
  //       </CardHeader>
  //     </Card>
  //     <div className="flex gap-4">
  //       {items.map((item) => (
  //         <Card key={item.id} className="max-w-[300px]">
  //           <CardHeader>
  //             <div>
  //               <Carousel className="group w-full max-w-xs">
  //                 <CarouselContent>
  //                   {item.files
  //                     .filter((f) => f.type === "image")
  //                     .sort((a, b) => (a.primary ? -1 : 1))
  //                     .map((item, index) => (
  //                       <CarouselItem key={index}>
  //                         <Image src={generateLink(item?.url)} alt={`Item image ${index}`} width={250} height={200} className="rounded-lg" />
  //                       </CarouselItem>
  //                     ))}
  //                 </CarouselContent>
  //                 <CarouselPrevious className="invisible left-1 opacity-0 transition-opacity group-hover:visible group-hover:opacity-100" />
  //                 <CarouselNext className="invisible right-1 opacity-0 transition-opacity group-hover:visible group-hover:opacity-100" />
  //               </Carousel>
  //               <p className="mt-4 text-center text-base font-bold">{item.title}</p>
  //             </div>
  //           </CardHeader>
  //           <CardContent>
  //             <p className="line-clamp-4 overflow-hidden text-ellipsis text-muted-foreground">{item.description}</p>
  //           </CardContent>
  //           <CardFooter className="flex w-full items-end justify-between">
  //             <div className="flex space-x-2">
  //               <TooltipWrapper label="Download files">
  //                 <Button variant="outline" size="icon">
  //                   <FolderDown />
  //                 </Button>
  //               </TooltipWrapper>
  //               <TooltipWrapper label="Download images">
  //                 <Button variant="outline" size="icon">
  //                   <ImageDown />
  //                 </Button>
  //               </TooltipWrapper>
  //               <TooltipWrapper label="Open">
  //                 <Button asChild variant="outline" size="icon">
  //                   <Link href="">
  //                     <Maximize2 />
  //                   </Link>
  //                 </Button>
  //               </TooltipWrapper>
  //             </div>
  //             <p className="text-right capitalize text-muted-foreground">
  //               {item.month} {item.year}
  //             </p>
  //           </CardFooter>
  //         </Card>
  //       ))}
  //     </div>
  //   </div>
  // );
}
