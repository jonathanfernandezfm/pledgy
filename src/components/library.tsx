"use client";

import { LibraryHeader } from "@/components/library-header";
import { type Tag } from "@/components/tag-selector";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getFilesLink, getImagesLink } from "@/lib/utils";
import { useDownloadQueue } from "@/providers/download-queue-provider";
import { months } from "@/schemas/CreateItemSchema";
import { type File, type Item } from "@prisma/client";
import { ChevronLeft, ChevronRight, DownloadIcon, Eye, FileText, Gift, ImageIcon, Package } from "lucide-react";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePostHog } from "posthog-js/react";
import { useState } from "react";

interface ImageCarouselProps {
  images: Array<{
    id: string;
    name: string;
    url: string;
    size: number;
  }>;
}

interface LibraryProps {
  id: string;
  items: (Item & { files: File[] })[];
  royalties: (Item & { files: File[] })[];
  campaign: {
    campaign: {
      name: string;
      url: string;
      image: string;
    };
    tier: {
      name: string;
    };
  };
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
    <div className="relative aspect-square overflow-hidden rounded-xl">
      {images[currentIndex] && (
        <Image
          src={getImagesLink(images[currentIndex].url) || "/placeholder.svg"}
          alt={images[currentIndex].name}
          width={800}
          height={800}
          className="w-full object-cover transition-opacity"
          onContextMenu={(e) => e.stopPropagation()}
        />
      )}
      {images.length > 1 && (
        <>
          {/* Navigation buttons positioned at the sides only */}
          <div className="absolute inset-y-0 left-0 flex items-center">
            <Button variant="secondary" size="icon" className="ml-2 h-8 w-8 rounded-full opacity-80 hover:opacity-100" onClick={prevImage}>
              <ChevronLeft className="h-4 w-4" />
              <span className="sr-only">Previous</span>
            </Button>
          </div>

          <div className="absolute inset-y-0 right-0 flex items-center">
            <Button variant="secondary" size="icon" className="mr-2 h-8 w-8 rounded-full opacity-80 hover:opacity-100" onClick={nextImage}>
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

export function Library({ items, royalties, campaign }: LibraryProps) {
  const { data: session } = useSession();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const pathname = usePathname();
  const { addDownloads } = useDownloadQueue();
  const posthog = usePostHog();
  const [selectedTags, setSelectedTags] = useState<Tag[]>([]);
  const [selectedMonths, setSelectedMonths] = useState<string[]>([]);

  const filteredItems = items
    .filter(
      (item) =>
        item.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase())) ||
        item.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.month && (months[item?.month] as string)?.toLowerCase().includes(searchQuery.toLowerCase())) ||
        item.year?.toString().includes(searchQuery),
    )
    .filter((item) => selectedMonths.length === 0 || (item.month && selectedMonths.includes(item.month?.toString())))
    .filter((item) => selectedTags.length === 0 || (item.tags && selectedTags.some((tag) => item.tags.includes(tag.id))));

  const filteredRewards = royalties
    .filter(
      (item) =>
        item.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase())) ||
        item.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.month && (months[item?.month] as string)?.toLowerCase().includes(searchQuery.toLowerCase())) ||
        item.year?.toString().includes(searchQuery),
    )
    .filter((item) => selectedMonths.length === 0 || (item.month && selectedMonths.includes(item.month?.toString())))
    .filter((item) => selectedTags.length === 0 || (item.tags && selectedTags.some((tag) => item.tags.includes(tag.id))));

  const handleFilterChange = (months: string[]) => {
    setSelectedMonths(months);
  };

  const handleTagChange = (tags: Tag[]) => {
    setSelectedTags(tags);
  };

  const handleDownloadAllImages = async (item: (typeof items)[0]) => {
    posthog.capture("download_all_images", {
      distinctId: session?.user.id,
      plan: item.id,
      campaign: item.campaign,
      timestamp: new Date().toISOString(),
    });

    const param = encodeURIComponent(JSON.stringify(item.files.filter((f) => f.type === "image").map((f) => f.key)));
    const url = `/api/images/all?keys=${param}&name=${item.title}-images.zip`;
    window.location.href = url;
  };

  const handleDownloadAllFiles = async (item: (typeof items)[0]) => {
    posthog.capture("download_all_files", {
      distinctId: session?.user.id,
      plan: item.id,
      campaign: item.campaign,
      timestamp: new Date().toISOString(),
    });

    const files = item.files.filter((i) => i.type === "file");
    if (!files.length) return;
    addDownloads(
      files.map((file) => ({
        filename: file.name,
        key: file.key,
        size: file.size,
      })),
    );
  };

  const trackClick = (item: Item, file: File) => {
    posthog.capture("download_file", {
      distinctId: session?.user.id,
      fileId: file.id,
      fileName: file.name,
      fileKey: file.key,
      plan: item.id,
      campaign: item.campaign,
      timestamp: new Date().toISOString(),
    });
  };

  return (
    <div>
      <LibraryHeader
        campaign={campaign}
        handleFilterChange={handleFilterChange}
        handleTagChange={handleTagChange}
        items={items.map((item) => ({ tags: item.tags, month: item.month === null ? undefined : item.month }))}
        searchQuery={searchQuery}
        selectedTags={selectedTags}
        selectedMonths={selectedMonths}
        tags={Array.from(new Set(items.flatMap((item) => item.tags)))}
        setSearchQuery={setSearchQuery}
      />
      <div className="space-y-6 pt-10 md:pt-[180px]">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
          {filteredRewards.map((item) => (
            <Card key={item.id} className="overflow-hidde relative flex flex-col border-[1px] border-amber-400/30">
              <Dialog open={selectedItem === item.id} onOpenChange={(open) => setSelectedItem(open ? item.id : null)}>
                <DialogTrigger asChild>
                  <Button
                    variant="ghost"
                    className="absolute right-2 top-2 z-10 h-8 w-8 rounded-full bg-background/80 p-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedItem(item.id);
                    }}
                  >
                    <Eye className="h-4 w-4" />
                    <span className="sr-only">View images</span>
                  </Button>
                </DialogTrigger>
                <DialogTitle hidden>View images</DialogTitle>
                <DialogContent className="max-w-4xl">
                  <div className="space-y-4">
                    <h2 className="text-xl font-bold hover:underline">{item.title}</h2>
                    <div className="relative aspect-video">
                      <ImageCarousel images={item.files.filter((f) => f.type === "image")} />
                    </div>
                    <div className="mt-2 flex gap-2">
                      {item.files
                        .filter((f) => f.type === "image")
                        .map((image) => (
                          <div key={image.id} className="relative aspect-square flex-1 overflow-hidden rounded-md border">
                            <Image src={getImagesLink(image.url) || "/placeholder.svg"} alt={image.name} width={800} height={800} className="object-cover" />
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

              <CardContent className="flex-1 p-4">
                <div className="mb-2 flex flex-wrap items-center justify-between">
                  <div className="flex flex-wrap gap-1">
                    {item.month && (
                      <Badge variant="outline" className="text-xs capitalize">
                        {months[item.month]} {item.year}
                      </Badge>
                    )}
                    <Badge variant="outline" className="gap-1 bg-amber-400 text-xs capitalize text-orange-950">
                      <Gift className="h-3 w-3" />
                      Reward
                    </Badge>
                    {item.tags.map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs capitalize">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
                <Link href={`${pathname}/items/${item.id}`}>
                  <h3 className="mb-1 line-clamp-1 text-lg font-semibold hover:underline">{item.title}</h3>
                </Link>
                <p className="line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
              </CardContent>

              <CardFooter className="flex flex-wrap items-center justify-between gap-y-1 p-4 pt-0">
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <ImageIcon className="h-3 w-3" />
                  {item.files.filter((f) => f.type === "image").length}
                  <FileText className="ml-2 h-3 w-3" />
                  {item.files.filter((f) => f.type === "file").length}
                </div>
                <div className="flex flex-wrap gap-2">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm">
                        <DownloadIcon className="mr-1 h-4 w-4" />
                        Download
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuSub>
                        <DropdownMenuSubTrigger>
                          <ImageIcon className="mr-2 h-4 w-4" />
                          Download Images
                        </DropdownMenuSubTrigger>
                        <DropdownMenuPortal>
                          <DropdownMenuSubContent>
                            <DropdownMenuItem onClick={() => handleDownloadAllImages(item)} className="cursor-pointer">
                              <Package />
                              <span>All (zip)</span>
                            </DropdownMenuItem>
                            {item.files
                              .filter((f) => f.type === "image")
                              .map((image) => (
                                <DropdownMenuItem key={image.id} asChild>
                                  <a href={getImagesLink(image.url)} download={image?.name} onClick={() => trackClick(item, image)} className="flex cursor-pointer items-center gap-2">
                                    <ImageIcon className="h-4 w-4" />
                                    {image.name}
                                    <span className="sr-only">Download {image?.name}</span>
                                  </a>
                                </DropdownMenuItem>
                              ))}
                          </DropdownMenuSubContent>
                        </DropdownMenuPortal>
                      </DropdownMenuSub>
                      <DropdownMenuSub>
                        <DropdownMenuSubTrigger>
                          <FileText className="mr-2 h-4 w-4" />
                          Download Files
                        </DropdownMenuSubTrigger>
                        <DropdownMenuPortal>
                          <DropdownMenuSubContent>
                            <DropdownMenuItem onClick={() => handleDownloadAllFiles(item)} className="cursor-pointer">
                              <Package />
                              <span>All</span>
                            </DropdownMenuItem>
                            {item.files
                              .filter((f) => f.type === "file")
                              .map((file) => (
                                <DropdownMenuItem key={file.id} asChild>
                                  <a href={getFilesLink(file.url)} download={file.name} onClick={() => trackClick(item, file)} className="flex cursor-pointer items-center gap-2">
                                    <Package />
                                    {file.name}
                                    <span className="sr-only">Download {file.name}</span>
                                  </a>
                                </DropdownMenuItem>
                              ))}
                          </DropdownMenuSubContent>
                        </DropdownMenuPortal>
                      </DropdownMenuSub>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`${pathname}/items/${item.id}`}>
                      <Eye className="mr-1 h-4 w-4" />
                      Open
                    </Link>
                  </Button>
                </div>
              </CardFooter>
            </Card>
          ))}
          {filteredItems.map((item) => (
            <Card key={item.id} className="relative flex flex-col overflow-hidden">
              <Dialog open={selectedItem === item.id} onOpenChange={(open) => setSelectedItem(open ? item.id : null)}>
                <DialogTrigger asChild>
                  <Button
                    variant="ghost"
                    className="absolute right-2 top-2 z-10 h-8 w-8 rounded-full bg-background/80 p-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedItem(item.id);
                    }}
                  >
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
                            <Image src={getImagesLink(image.url) || "/placeholder.svg"} alt={image.name} width={800} height={800} className="object-cover" />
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

              <CardContent className="flex-1 p-4">
                <Link href={`${pathname}/items/${item.id}`}>
                  <h3 className="mb-2 line-clamp-1 text-lg font-semibold hover:underline">{item.title}</h3>
                </Link>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-y-2">
                  <div className="flex flex-wrap gap-1">
                    {item.month && (
                      <Badge variant="outline" className="text-xs capitalize">
                        {months[item.month]} {item.year}
                      </Badge>
                    )}
                    {item.tags.map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs capitalize">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>

                <p className="line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
              </CardContent>

              <CardFooter className="flex flex-wrap items-center justify-between gap-y-1 p-4 pt-0">
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <ImageIcon className="h-3 w-3" />
                  {item.files.filter((f) => f.type === "image").length}
                  <FileText className="ml-2 h-3 w-3" />
                  {item.files.filter((f) => f.type === "file").length}
                </div>
                <div className="flex flex-wrap gap-2">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm">
                        <DownloadIcon className="mr-1 h-4 w-4" />
                        Download
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuSub>
                        <DropdownMenuSubTrigger>
                          <ImageIcon className="mr-2 h-4 w-4" />
                          Download Images
                        </DropdownMenuSubTrigger>
                        <DropdownMenuPortal>
                          <DropdownMenuSubContent>
                            <DropdownMenuItem onClick={() => handleDownloadAllImages(item)} className="cursor-pointer">
                              <Package />
                              <span>All (zip)</span>
                            </DropdownMenuItem>
                            {item.files
                              .filter((f) => f.type === "image")
                              .map((image) => (
                                <DropdownMenuItem key={image.id} asChild>
                                  <a href={getImagesLink(image.url)} download={image?.name} onClick={() => trackClick(item, image)} className="flex cursor-pointer items-center gap-2">
                                    <ImageIcon className="h-4 w-4" />
                                    {image.name}
                                    <span className="sr-only">Download {image?.name}</span>
                                  </a>
                                </DropdownMenuItem>
                              ))}
                          </DropdownMenuSubContent>
                        </DropdownMenuPortal>
                      </DropdownMenuSub>
                      <DropdownMenuSub>
                        <DropdownMenuSubTrigger>
                          <FileText className="mr-2 h-4 w-4" />
                          Download Files
                        </DropdownMenuSubTrigger>
                        <DropdownMenuPortal>
                          <DropdownMenuSubContent>
                            <DropdownMenuItem onClick={() => handleDownloadAllFiles(item)} className="cursor-pointer">
                              <Package />
                              <span>All</span>
                            </DropdownMenuItem>
                            {item.files
                              .filter((f) => f.type === "file")
                              .map((file) => (
                                <DropdownMenuItem key={file.id} asChild>
                                  <a href={getFilesLink(file.url)} download={file.name} onClick={() => trackClick(item, file)} className="flex cursor-pointer items-center gap-2">
                                    <Package />
                                    {file.name}
                                    <span className="sr-only">Download {file.name}</span>
                                  </a>
                                </DropdownMenuItem>
                              ))}
                          </DropdownMenuSubContent>
                        </DropdownMenuPortal>
                      </DropdownMenuSub>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`${pathname}/items/${item.id}`}>
                      <Eye className="mr-1 h-4 w-4" />
                      Open
                    </Link>
                  </Button>
                </div>
                {/* <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button> */}
              </CardFooter>
            </Card>
          ))}
        </div>

        {filteredItems.length === 0 && filteredRewards.length === 0 && (
          <div className="py-12 text-center">
            <ImageIcon className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-medium">No items found</h3>
            <p className="mt-2 text-sm text-muted-foreground">You do not have any reward yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
