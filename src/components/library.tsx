"use client";

import { TooltipWrapper } from "@/components/tooltip-wrapper";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { parseMyUserPledges } from "@/lib/patreon";
import { generateLink } from "@/lib/utils";
import { useUserState } from "@/providers/user-provider";
import { type File, type Item } from "@prisma/client";
import { format } from "date-fns";
import { Bookmark, FolderDown, ImageDown, Maximize2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";

export function Library({ items }: { id: string; items: (Item & { files: File[] })[] }) {
  const { relations, pledges } = useUserState();
  const searchParams = useSearchParams();

  const campaignId = useMemo(() => searchParams.get("campaign"), [searchParams]);

  const campaign = useMemo(() => {
    if (!campaignId) return null;
    if (pledges) {
      const data = parseMyUserPledges(pledges, relations as any[]);

      return data[campaignId];
    }
  }, [pledges, relations]);

  if (!searchParams.get("campaign")) return null;

  console.log(campaign);
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <h1 className="text-sm font-medium">{campaign?.campaign.name}</h1>
            <p className="flex items-center break-words text-xs text-muted-foreground">
              <Bookmark className="mr-1 inline" size={14} />
              {campaign?.tier.name}
            </p>
          </div>
          <div>
            <h1 className="text-sm font-medium">Subscribed for {campaign?.pledge.monthsAsPatron} month</h1>
            {campaign?.pledge.startDate && <p className="break-words text-xs text-muted-foreground">Since {format(campaign?.pledge.startDate, "PPP")}</p>}
          </div>
        </CardHeader>
      </Card>
      <div className="flex gap-4">
        {items.map((item) => (
          <Card key={item.id} className="max-w-[300px]">
            <CardHeader>
              <div>
                <Carousel className="group w-full max-w-xs">
                  <CarouselContent>
                    {item.files
                      .filter((f) => f.type === "image")
                      .sort((a, b) => (a.primary ? -1 : 1))
                      .map((item, index) => (
                        <CarouselItem key={index}>
                          <Image src={generateLink(item?.url)} alt={`Item image ${index}`} width={250} height={200} className="rounded-lg" />
                        </CarouselItem>
                      ))}
                  </CarouselContent>
                  <CarouselPrevious className="invisible left-1 opacity-0 transition-opacity group-hover:visible group-hover:opacity-100" />
                  <CarouselNext className="invisible right-1 opacity-0 transition-opacity group-hover:visible group-hover:opacity-100" />
                </Carousel>
                <p className="mt-4 text-center text-base font-bold">{item.title}</p>
              </div>
            </CardHeader>
            <CardContent>
              <p className="line-clamp-4 overflow-hidden text-ellipsis text-muted-foreground">{item.description}</p>
            </CardContent>
            <CardFooter className="flex w-full items-end justify-between">
              <div className="flex space-x-2">
                <TooltipWrapper label="Download files">
                  <Button variant="outline" size="icon">
                    <FolderDown />
                  </Button>
                </TooltipWrapper>
                <TooltipWrapper label="Download images">
                  <Button variant="outline" size="icon">
                    <ImageDown />
                  </Button>
                </TooltipWrapper>
                <TooltipWrapper label="Open">
                  <Button asChild variant="outline" size="icon">
                    <Link href="">
                      <Maximize2 />
                    </Link>
                  </Button>
                </TooltipWrapper>
              </div>
              <p className="text-right capitalize text-muted-foreground">
                {item.month} {item.year}
              </p>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
