import MonthFilter from "@/components/month-filter";
import { type Tag, TagSelector } from "@/components/tag-selector";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { type PledgeData } from "@/schemas/UserPatreon";
import { Search, SquareArrowOutUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React from "react";

interface LibraryHeaderProps {
  size?: "small" | "large";
  campaign: PledgeData;
  items: Array<{
    tags: string[];
    month?: number;
  }>;
  searchQuery: string;
  tags: string[];
  selectedTags: Tag[];
  selectedMonths: string[];
  handleTagChange: (tags: Tag[]) => void;
  setSearchQuery: (query: string) => void;
  handleFilterChange: (months: string[]) => void;
  topBar?: React.ReactNode;
  offsetTop?: boolean;
}

export const LibraryHeader: React.FC<LibraryHeaderProps> = ({
  size,
  campaign,
  searchQuery,
  tags,
  selectedTags,
  selectedMonths,
  handleTagChange,
  setSearchQuery,
  handleFilterChange,
  topBar,
  offsetTop,
}) => {
  const { open } = useSidebar();
  const horizontalPadding = offsetTop ? "md:px-6" : "md:pl-10 md:pr-10";

  console.log("rendering header");
  return (
    <div
      className={cn(
        "transition-all duration-200 ease-linear md:left-80 md:z-50 md:mb-6 md:w-[calc(100%-20rem)] md:bg-background md:pb-4",
        offsetTop ? "md:top-0" : "md:top-0",
        !open && "md:left-12 md:w-[calc(100%-3rem)]",
        size === "small" ? "md:border-top md:w-[calc(100%-1rem)] md:pt-6" : cn("md:fixed md:border-b", horizontalPadding, offsetTop ? "md:pt-6" : "md:pt-10"),
      )}
    >
      {size === "small" ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 sm:mt-0">
          <a href={campaign.campaign.url!} className="flex items-center gap-2" target="_blank" rel="noopener noreferrer">
            <Image src={campaign.campaign.image!} width={48} height={48} alt="Campaign logo" className="rounded-md" />
            <div>
              <div className="flex items-center gap-2 text-lg font-bold">
                {campaign.campaign.name}
                <SquareArrowOutUpRight size={14} />
              </div>
              <Badge>{campaign.tier.name}</Badge>
            </div>
          </a>
          <div className="flex w-full justify-between gap-4 self-end sm:w-auto sm:justify-end">
            <Button asChild>
              <Link href={campaign.campaign.name?.toLocaleLowerCase().replaceAll(" ", "-") ?? "#"}>See all</Link>
            </Button>
          </div>
        </div>
      ) : (
        <>
          {topBar ? <div className="mb-4">{topBar}</div> : null}
          <h1 className="flex items-center gap-4 text-2xl font-bold">
            <a href={campaign.campaign.url!} className="flex items-center gap-2" target="_blank" rel="noopener noreferrer">
              <Image src={campaign.campaign.image!} width={64} height={64} alt="Campaign logo" className="rounded-md" />
              <div>
                <div className="flex items-center gap-2">
                  {campaign.campaign.name}
                  <SquareArrowOutUpRight size={14} />
                </div>
                <Badge>{campaign.tier.name}</Badge>
              </div>
            </a>
          </h1>

          <div className="mt-6 flex flex-col gap-4">
            <div className="flex flex-col justify-between gap-2 sm:flex-row">
              <div className="relative w-full sm:max-w-xs">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input type="search" placeholder="Search items..." className="pl-8 text-sm" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
              </div>
              <div className="flex flex-wrap gap-2">
                <MonthFilter selectedMonths={selectedMonths} onFilterChange={handleFilterChange} />
                <TagSelector tags={tags.map((tag) => ({ id: tag, name: tag }))} selectedTags={selectedTags} onChange={handleTagChange} placeholder="Select tags..." />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
