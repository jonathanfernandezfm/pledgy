"use client";

import { format } from "date-fns";
import { Calendar, ChevronLeft, ChevronRight, Clock, Download, DownloadCloud, File as FileIcon, FileText, ImageIcon, Maximize2, Tag } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { cn, formatFileSize, getFilesLink, getImagesLink } from "@/lib/utils";
import { useDownloadQueue } from "@/providers/download-queue-provider";
import { usePatreon } from "@/providers/user-provider";
import { months } from "@/schemas/CreateItemSchema";
import { type File, type Item } from "@prisma/client";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { usePostHog } from "posthog-js/react";

interface ItemDetailsProps {
  item: Item & { files: File[] };
}

export function ItemDetails({ item }: ItemDetailsProps) {
  const { data: session } = useSession();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const router = useRouter();
  const { user } = usePatreon();
  const posthog = usePostHog();
  const { addDownloads } = useDownloadQueue();

  const tier = useMemo(() => {
    if (!user.pledges || !item.campaign) return null;
    return user.pledges[item.campaign]?.tier;
  }, [user.pledges]);

  const images = item.files.filter((f) => f.type === "image");
  const currentImage = images[currentImageIndex];

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case "pdf":
        return <FileText className="h-5 w-5 text-red-500" />;
      case "docx":
      case "doc":
        return <FileText className="h-5 w-5 text-blue-500" />;
      case "xlsx":
      case "xls":
        return <FileText className="h-5 w-5 text-green-500" />;
      case "txt":
        return <FileText className="h-5 w-5 text-gray-500" />;
      default:
        return <FileIcon className="h-5 w-5 text-gray-500" />;
    }
  };

  const handleDownloadAllImages = async () => {
    posthog.capture("download_all_images", {
      distinctId: session?.user.email ?? session?.user.id,
      plan: item?.title,
      item: item?.title,
      campaign: item.campaign,
      timestamp: new Date().toISOString(),
    });

    const param = encodeURIComponent(JSON.stringify(item.files.filter((f) => f.type === "image").map((f) => f.key)));
    const url = `/api/images/all?keys=${param}&name=${item?.title}-images.zip`;
    window.open(url, "_blank");
  };

  const handleDownloadAllFiles = async () => {
    posthog.capture("download_all_files", {
      distinctId: session?.user.email ?? session?.user.id,
      plan: item?.title,
      item: item?.title,
      campaign: item.campaign,
      timestamp: new Date().toISOString(),
    });

    const files = item.files.filter((i) => i.type === "file");
    if (!files.length) return;
    addDownloads(
      files.map((file) => ({
        item: item?.title,
        filename: file.name,
        key: file.key,
        size: file.size,
      })),
    );
  };

  const trackClick = (file: File) => {
    posthog.capture("download_file", {
      distinctId: session?.user.email ?? session?.user.id,
      fileId: file.id,
      fileName: file.name,
      fileKey: file.key,
      plan: item.id,
      campaign: item.campaign,
      item: item?.title,
      timestamp: new Date().toISOString(),
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={() => router.back()} size="icon">
              <ChevronLeft />
            </Button>
            <h1 className="text-xl font-bold sm:text-2xl">{item?.title}</h1>
          </div>
          <Badge variant="outline" className="mt-1 w-fit text-xs capitalize sm:mt-0 sm:text-sm">
            {months[item.month!]} {item.year}
          </Badge>
          {item.tags &&
            item.tags.length > 0 &&
            item.tags.map((tag) => (
              <Badge key={tag} variant="outline" className="mt-1 w-fit bg-primary text-xs capitalize text-primary-foreground sm:mt-0 sm:text-sm">
                {tag}
              </Badge>
            ))}
        </div>
        <div className="flex w-full gap-2 sm:w-auto sm:flex-row sm:gap-2">
          <Button variant="default" size="sm" onClick={handleDownloadAllImages} disabled={!item.files.filter((i) => i.type === "image").length} className="w-full sm:w-auto">
            <ImageIcon className="mr-2 h-4 w-4" />
            Download Images
          </Button>

          <Button variant="default" size="sm" onClick={handleDownloadAllFiles} disabled={!item.files.filter((i) => i.type === "file").length} className="w-full sm:w-auto">
            <DownloadCloud className="mr-2 h-4 w-4" />
            Download Files
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-8 lg:grid-cols-[40%_1fr]">
        {/* Left column - Images */}
        <div>
          <Card className="w-full rounded-lg">
            <CardContent className="relative p-0">
              {/* Main carousel image */}
              <div className="relative aspect-square overflow-hidden rounded-t-lg">
                <Image
                  src={getImagesLink(currentImage?.url) ?? "/placeholder.svg"}
                  alt={currentImage?.name ?? "Item image"}
                  width={1024}
                  height={1024}
                  className="object-cover"
                  onContextMenu={(e) => e.stopPropagation()}
                />

                <div className="absolute inset-y-0 left-0 flex items-center">
                  <Button
                    variant="secondary"
                    size="icon"
                    className="ml-2 h-8 w-8 rounded-full opacity-80 hover:opacity-100"
                    onClick={(e) => {
                      e.stopPropagation();
                      prevImage();
                    }}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span className="sr-only">Previous</span>
                  </Button>
                </div>

                <div className="absolute inset-y-0 right-0 flex items-center">
                  <Button
                    variant="secondary"
                    size="icon"
                    className="mr-2 h-8 w-8 rounded-full opacity-80 hover:opacity-100"
                    onClick={(e) => {
                      e.stopPropagation();
                      nextImage();
                    }}
                  >
                    <ChevronRight className="h-4 w-4" />
                    <span className="sr-only">Next</span>
                  </Button>
                </div>

                <Button variant="secondary" size="icon" className="absolute right-14 top-2 h-8 w-8 rounded-full opacity-80 hover:opacity-100">
                  <a href={getImagesLink(currentImage?.url)} download={currentImage?.name}>
                    <Download className="h-4 w-4" />
                    <span className="sr-only">Download {currentImage?.name}</span>
                  </a>
                </Button>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="secondary" size="icon" className="absolute right-2 top-2 h-8 w-8 rounded-full opacity-80 hover:opacity-100" onClick={(e) => e.stopPropagation()}>
                      <Maximize2 className="h-4 w-4" />
                      <span className="sr-only">View full size</span>
                    </Button>
                  </DialogTrigger>
                  <DialogTitle hidden>View full size images</DialogTitle>
                  <DialogContent className="max-w-4xl">
                    <div className="relative aspect-square max-h-[80vh]">
                      <Image
                        src={getImagesLink(currentImage?.url) ?? "/placeholder.svg"}
                        alt={currentImage?.name ?? "Item image"}
                        fill
                        className="object-contain"
                        onContextMenu={(e) => e.stopPropagation()}
                      />
                    </div>
                    <div className="mt-2 text-center text-sm">
                      {currentImage?.name} ({formatFileSize(BigInt(currentImage?.size ?? 0))})
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              {/* Thumbnail navigation */}
              <div className="p-2 sm:p-4">
                <div className="mb-2 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <h3 className="flex items-center gap-1 font-medium">
                    <ImageIcon className="h-4 w-4" />
                    Images
                  </h3>
                  <span className="text-xs text-muted-foreground sm:text-sm">
                    {currentImageIndex + 1} of {images.length}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2 overflow-x-auto pb-2">
                  {images.map((image, index) => (
                    <button
                      key={image.id}
                      onClick={() => setCurrentImageIndex(index)}
                      className={cn("relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-md border-2 sm:h-16 sm:w-16", index === currentImageIndex ? "border-primary" : "border-transparent")}
                    >
                      <Image src={getImagesLink(image.url) ?? "/placeholder.svg"} alt={image.name} fill className="object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right column - Details and Files */}
        <div className="space-y-4 sm:space-y-6">
          <Card className="w-full">
            <CardContent className="p-2 sm:p-4">
              <h3 className="mb-2 font-medium sm:mb-4">Description</h3>
              <div className="whitespace-pre-wrap text-sm">{item.description}</div>
            </CardContent>
          </Card>

          <Card className="w-full">
            <CardContent className="p-2 sm:p-4">
              <h3 className="mb-2 font-medium sm:mb-4">Details</h3>
              <div className="space-y-2 sm:space-y-4">
                <div className="grid grid-cols-[1fr_auto] gap-2">
                  {!item.permanent && (
                    <>
                      <div className="text-xs font-medium sm:text-sm">Start Date</div>
                      <div className="flex items-center gap-1 text-right text-xs sm:text-sm">
                        <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                        {item.startDate && format(item.startDate, "PPP")}
                      </div>
                    </>
                  )}

                  {!item.permanent && (
                    <>
                      <div className="text-xs font-medium sm:text-sm">End Date</div>
                      <div className="flex items-center gap-1 text-right text-xs sm:text-sm">
                        <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                        {item.endDate && format(item.endDate, "PPP")}
                      </div>
                    </>
                  )}

                  <div className="text-xs font-medium sm:text-sm">Duration</div>
                  <div className="flex items-center gap-1 text-right text-xs sm:text-sm">
                    <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                    {item.endDate && item.startDate && !item.permanent && <>{Math.ceil((item.endDate.getTime() - item.startDate.getTime()) / (1000 * 60 * 60 * 24))} days</>}
                    {item.permanent && <span className="text-xs text-muted-foreground sm:text-sm">Forever</span>}
                  </div>
                </div>

                {item.month !== null && item.year && (
                  <>
                    <Separator />
                    <div className="grid grid-cols-[1fr_auto] gap-2">
                      <div className="text-xs font-medium sm:text-sm">Month</div>
                      <div className="text-right text-xs capitalize sm:text-sm">{months[item.month]}</div>

                      <div className="text-xs font-medium sm:text-sm">Year</div>
                      <div className="text-right text-xs sm:text-sm">{item.year}</div>
                    </div>
                  </>
                )}

                {user.pledges && Object.keys(user.pledges).length > 0 && (
                  <>
                    <Separator />

                    <div>
                      <div className="mb-2 flex items-center text-xs font-medium sm:text-sm">
                        <Tag className="mr-1 h-4 w-4" />
                        Available for
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {tier && item.tier?.find((t) => t === tier.id) ? (
                          <Badge variant="secondary" className="px-2 py-1">
                            {tier.name}
                          </Badge>
                        ) : (
                          <span className="text-xs text-muted-foreground sm:text-sm">All tiers</span>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="w-full">
            <CardContent className="p-2 sm:p-4">
              <h3 className="mb-2 flex items-center gap-1 font-medium sm:mb-4">
                <FileText className="h-4 w-4" />
                Files
              </h3>
              <div className="space-y-2 sm:space-y-3">
                {item.files
                  .filter((f) => f.type === "file")
                  .map((file) => (
                    <div key={file.id} className="flex items-center justify-between rounded-lg border bg-card p-2 transition-colors hover:bg-accent/50 sm:p-3">
                      <div className="flex items-center gap-2 sm:gap-3">
                        {getFileIcon(file.type)}
                        <div>
                          <p className="text-xs font-medium sm:text-sm">{file.name}</p>
                          <p className="text-[10px] text-muted-foreground sm:text-xs">{formatFileSize(file.size)}</p>
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" asChild>
                        <a href={getFilesLink(file.url)} download={file.name} onClick={() => trackClick(file)}>
                          <Download className="h-4 w-4" />
                          <span className="sr-only">Download {file.name}</span>
                        </a>
                      </Button>
                    </div>
                  ))}
                {item.files.filter((f) => f.type === "file").length === 0 && (
                  <div className="flex text-xs text-muted-foreground sm:text-sm">
                    <p>No files available for this item.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
