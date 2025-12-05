"use client";

import { fetchLibraryItems, type LibraryFiltersInput } from "@/actions/library-items";
import { LibraryHeader } from "@/components/library-header";
import { LibraryCollections } from "@/components/library-collections";
import { MONTH_OPTIONS } from "@/components/month-filter";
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, getFilesLink, getImagesLink } from "@/lib/utils";
import { useDownloadQueue } from "@/providers/download-queue-provider";
import { type PledgeData } from "@/schemas/UserPatreon";
import { type LibraryCollectionSummary } from "@/types/library";
import { Collection, type File, type Item } from "@prisma/client";
import { ArrowLeft, ChevronLeft, ChevronRight, Copy, DownloadIcon, Eye, FileText, Gift, ImageIcon, Loader2, Package, Plus } from "lucide-react";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { usePostHog } from "posthog-js/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrum";
import { useToast } from "@/hooks/use-toast";

const ITEMS_PER_PAGE = 15;
const MIN_SKELETON_CARDS = 6;
const computeSkeletonCount = (count: number) => Math.min(Math.max(count, MIN_SKELETON_CARDS), ITEMS_PER_PAGE);

interface ImageCarouselProps {
  images: Array<{
    id: string;
    name: string;
    url: string;
    size: bigint;
  }>;
}

type LibraryLoadContext = { type: "creator"; campaignId: string } | { type: "patron"; campaignSlug: string };

interface LibraryProps {
  items: (Item & { files: File[]; collections: { id: string }[]; rewardAccessible?: boolean })[];
  campaign: PledgeData;
  collections?: LibraryCollectionSummary[];
  preview?: boolean;
  breadcrumbItems?: { label: string; href: string }[];
  createLink?: string;
  loadContext: LibraryLoadContext;
}

function ImageCarousel({ images }: ImageCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  const nextImage = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
    setIsLoaded(false);
  };

  const prevImage = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
    setIsLoaded(false);
  };

  const currentImage = images[currentIndex];

  return (
    <div className="relative aspect-square overflow-hidden rounded-xl">
      {currentImage && (
        <>
          {!isLoaded && <div className="absolute inset-0 animate-pulse bg-muted" />}
          <Image
            src={getImagesLink(currentImage.url) || "/placeholder.svg"}
            alt={currentImage.name}
            width={800}
            height={800}
            className={cn("w-full object-cover transition-opacity duration-300", isLoaded ? "opacity-100" : "opacity-0")}
            onContextMenu={(e) => e.stopPropagation()}
            onLoadingComplete={() => setIsLoaded(true)}
            loading={currentIndex === 0 ? "eager" : "lazy"}
            priority={currentIndex === 0}
          />
        </>
      )}
      {images.length > 1 && currentIndex + 1 < images.length && (
        <Image src={getImagesLink(images[currentIndex + 1]?.url ?? "") || "/placeholder.svg"} alt="" width={1} height={1} className="hidden" loading="lazy" aria-hidden="true" />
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

export function Library({ items, campaign, collections, preview, breadcrumbItems, createLink, loadContext }: LibraryProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const collectionsList = useMemo(() => collections ?? [], [collections]);
  const showTabs = collectionsList.length > 0;
  const [activeTab, setActiveTab] = useState<"items" | "collections">("items");
  const [activeCollectionId, setActiveCollectionId] = useState<string | null>(() => {
    const requested = searchParams?.get("collection") ?? null;
    if (!requested) return null;
    return collectionsList.some((collection) => collection.id === requested) ? requested : null;
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const { addDownloads } = useDownloadQueue();
  const posthog = usePostHog();
  const [selectedTags, setSelectedTags] = useState<Tag[]>([]);
  const [selectedMonths, setSelectedMonths] = useState<string[]>([]);
  const [itemsState, setItemsState] = useState(items);
  const [hasMore, setHasMore] = useState(items.length === ITEMS_PER_PAGE);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isApplyingFilters, setIsApplyingFilters] = useState(false);
  const [skeletonCount, setSkeletonCount] = useState(() => computeSkeletonCount(items.length));
  const monthLabelByValue = useMemo(() => {
    const map = new Map<string, string>();
    MONTH_OPTIONS.forEach((option) => map.set(option.value, option.label));
    return map;
  }, []);
  const monthValueByLabel = useMemo(() => {
    const map = new Map<string, string>();
    MONTH_OPTIONS.forEach((option) => map.set(option.label.toLowerCase(), option.value));
    return map;
  }, []);
  const visibleItems = useMemo(() => {
    if (!activeCollectionId) {
      return itemsState;
    }

    return itemsState.filter((item) => item.collections?.some((collection) => collection.id === activeCollectionId));
  }, [activeCollectionId, itemsState]);
  const headerTags = useMemo(() => Array.from(new Set(visibleItems.flatMap((item) => item.tags ?? []))), [visibleItems]);
  const tagOptions = useMemo(() => headerTags.map((tag) => ({ id: tag, name: tag })), [headerTags]);
  const lastAppliedQueryKey = useRef<string | null>(null);
  const lastAppliedSearch = useRef<string | null>(null);
  const lastAppliedMonthsKey = useRef<string | null>(null);
  const filtersKeyRef = useRef<string | null>(null);
  const filtersInitialized = useRef(false);
  const expectedCollectionParamRef = useRef<string | null | undefined>(undefined);
  const { toast } = useToast();
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const updateQueryParams = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams?.toString());
      let shouldUpdate = false;

      if (params.has("view")) {
        params.delete("view");
        shouldUpdate = true;
      }

      for (const [key, value] of Object.entries(updates)) {
        if (value === null) {
          if (params.has(key)) {
            params.delete(key);
            shouldUpdate = true;
          }
        } else if (params.get(key) !== value) {
          params.set(key, value);
          shouldUpdate = true;
        }
      }

      if (!shouldUpdate) return;

      const queryString = params.toString();
      const target = queryString.length > 0 ? `${pathname}?${queryString}` : pathname;
      router.replace(target, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  useEffect(() => {
    if (!showTabs && activeTab === "collections") {
      setActiveTab("items");
    }
  }, [showTabs, activeTab]);

  useEffect(() => {
    if (!showTabs) {
      if (activeCollectionId) {
        setActiveCollectionId(null);
        expectedCollectionParamRef.current = null;
        updateQueryParams({
          collection: null,
        });
      }
      return;
    }

    if (activeTab === "collections") {
      if (activeCollectionId) {
        setActiveCollectionId(null);
      }
      return;
    }

    const rawCollectionParam = searchParams?.get("collection");
    const collectionParam = rawCollectionParam ?? null;
    const expectedCollectionParam = expectedCollectionParamRef.current;

    if (expectedCollectionParam !== undefined) {
      const matchesExpectation = expectedCollectionParam === null ? collectionParam === null : collectionParam === expectedCollectionParam;
      if (!matchesExpectation) {
        return;
      }
      expectedCollectionParamRef.current = undefined;
    }

    if (!collectionParam) {
      if (activeCollectionId && !isApplyingFilters) {
        setActiveCollectionId(null);
      }
      return;
    }

    const exists = collectionsList.some((collection) => collection.id === collectionParam);
    if (!exists) {
      if (activeCollectionId) {
        setActiveCollectionId(null);
      }
      expectedCollectionParamRef.current = null;
      updateQueryParams({
        collection: null,
      });
      return;
    }

    if (collectionParam !== activeCollectionId) {
      setActiveCollectionId(collectionParam);
    }
  }, [activeCollectionId, activeTab, collectionsList, isApplyingFilters, searchParams, showTabs, updateQueryParams]);

  const handleTabChange = useCallback(
    (value: string) => {
      if (!showTabs) return;
      const nextTab = value === "collections" ? "collections" : "items";
      setActiveTab(nextTab);
      if (nextTab === "collections") {
        if (activeCollectionId) {
          setActiveCollectionId(null);
          expectedCollectionParamRef.current = null;
          updateQueryParams({
            collection: null,
          });
        } else {
          setActiveCollectionId(null);
        }
      }
    },
    [activeCollectionId, showTabs, updateQueryParams],
  );

  const handleSelectCollection = useCallback(
    (collectionId: string) => {
      expectedCollectionParamRef.current = collectionId;
      setActiveCollectionId(collectionId);
      setActiveTab("items");
      updateQueryParams({
        collection: collectionId,
      });
    },
    [updateQueryParams],
  );

  const handleClearCollection = useCallback(() => {
    if (!activeCollectionId) return;
    expectedCollectionParamRef.current = null;
    setActiveCollectionId(null);
    updateQueryParams({
      collection: null,
    });
  }, [activeCollectionId, updateQueryParams]);

  useEffect(() => {
    if (!searchParams) return;

    const urlValues = searchParams.getAll("tags");

    if (urlValues.length === 0) {
      lastAppliedQueryKey.current = null;
      return;
    }

    const parsedValues = urlValues
      .flatMap((value) => value.split(","))
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0);

    if (parsedValues.length === 0) {
      lastAppliedQueryKey.current = null;
      return;
    }

    const normalizedKey = parsedValues.map((tag) => tag.toLowerCase()).join("|");

    if (normalizedKey === lastAppliedQueryKey.current) {
      return;
    }

    const matches = tagOptions.filter((tag) => parsedValues.some((value) => value.toLowerCase() === tag.id.toLowerCase()));

    if (matches.length === 0) {
      return;
    }

    lastAppliedQueryKey.current = normalizedKey;
    setSelectedTags(matches);
  }, [searchParams, tagOptions]);

  useEffect(() => {
    setItemsState(items);
    setHasMore(items.length === ITEMS_PER_PAGE);
    setSkeletonCount(computeSkeletonCount(items.length));
  }, [items]);

  useEffect(() => {
    if (!searchParams) return;

    const queryParam = searchParams.get("search");

    if (queryParam === null) {
      if (lastAppliedSearch.current !== null) {
        lastAppliedSearch.current = null;
        setSearchQuery("");
      }
      return;
    }

    if (queryParam === lastAppliedSearch.current) {
      return;
    }

    lastAppliedSearch.current = queryParam;
    setSearchQuery(queryParam);
  }, [searchParams]);

  useEffect(() => {
    if (!searchParams) return;

    const monthParams = searchParams.getAll("months");

    if (monthParams.length === 0) {
      lastAppliedMonthsKey.current = null;
      return;
    }

    const parsedMonths = monthParams
      .flatMap((value) => value.split(","))
      .map((month) => month.trim())
      .filter((month) => month.length > 0);

    if (parsedMonths.length === 0) {
      lastAppliedMonthsKey.current = null;
      return;
    }

    const normalizedKey = parsedMonths
      .map((month) => month.toLowerCase())
      .sort()
      .join("|");

    if (normalizedKey === lastAppliedMonthsKey.current) {
      return;
    }

    const matchedValues = parsedMonths.map((month) => monthValueByLabel.get(month.toLowerCase())).filter((value): value is string => value !== undefined);

    if (matchedValues.length === 0) {
      return;
    }

    lastAppliedMonthsKey.current = normalizedKey;
    setSelectedMonths(matchedValues);
  }, [searchParams, monthValueByLabel]);

  const campaignSlug = useMemo(() => campaign.campaign.name?.toLocaleLowerCase().replaceAll(" ", "-") ?? "", [campaign.campaign.name]);

  const filterPayload = useMemo(() => {
    const payload: LibraryFiltersInput = {};
    const trimmedSearch = searchQuery.trim();
    if (trimmedSearch.length > 0) {
      payload.search = trimmedSearch;
    }

    if (selectedTags.length > 0) {
      payload.tags = selectedTags.map((tag) => tag.id);
    }

    if (selectedMonths.length > 0) {
      const monthLabels = selectedMonths.map((value) => monthLabelByValue.get(value)).filter((label): label is string => Boolean(label));
      if (monthLabels.length > 0) {
        payload.months = monthLabels;
      }
    }

    if (activeCollectionId) {
      payload.collectionId = activeCollectionId;
    }

    return payload;
  }, [activeCollectionId, searchQuery, selectedTags, selectedMonths, monthLabelByValue]);
  const hasActiveFilters = Boolean(filterPayload.search) || (filterPayload.tags?.length ?? 0) > 0 || (filterPayload.months?.length ?? 0) > 0 || Boolean(filterPayload.collectionId);

  const shareUrl = useMemo(() => {
    const origin = typeof window !== "undefined" ? window.location.origin : "https://pledgy.app";
    if (!campaignSlug) return "";

    const params = new URLSearchParams();
    if (filterPayload.tags && filterPayload.tags.length > 0) {
      params.set("tags", filterPayload.tags.join(","));
    }

    if (filterPayload.search) {
      params.set("search", filterPayload.search);
    }

    if (filterPayload.months && filterPayload.months.length > 0) {
      const sortedMonths = [...filterPayload.months].sort((a, b) => a.localeCompare(b));
      params.set("months", sortedMonths.join(","));
    }

    if (filterPayload.collectionId) {
      params.set("collection", filterPayload.collectionId);
    }

    const queryString = params.toString();
    return `${origin}/${campaignSlug}${queryString ? `?${queryString}` : ""}`;
  }, [campaignSlug, filterPayload]);

  const loadPage = useCallback(
    async (skip: number) => {
      return await fetchLibraryItems({
        ...loadContext,
        skip,
        limit: ITEMS_PER_PAGE,
        filters: filterPayload,
      });
    },
    [loadContext, filterPayload],
  );

  const refreshItems = useCallback(async () => {
    try {
      const { items: freshItems, hasMore: nextHasMore } = await loadPage(0);
      setItemsState(freshItems);
      setHasMore(nextHasMore);
      setSkeletonCount(computeSkeletonCount(freshItems.length));
    } catch (error) {
      console.error(error);
      toast({
        title: "Unable to load items",
        description: "Please try again shortly.",
        variant: "destructive",
      });
    }
  }, [loadPage, toast]);

  const filtersKey = useMemo(() => JSON.stringify(filterPayload), [filterPayload]);
  const activeCollection = useMemo(() => (activeCollectionId ? (collectionsList.find((collection) => collection.id === activeCollectionId) ?? null) : null), [activeCollectionId, collectionsList]);
  const shouldShowSkeleton = isApplyingFilters;

  useEffect(() => {
    if (!filtersInitialized.current) {
      filtersInitialized.current = true;
      filtersKeyRef.current = filtersKey;

      if (hasActiveFilters) {
        setIsRefreshing(true);
        void refreshItems().finally(() => {
          setIsRefreshing(false);
        });
      }

      return;
    }

    if (filtersKey === filtersKeyRef.current) return;
    filtersKeyRef.current = filtersKey;

    const previousVisibleCount = activeCollectionId ? visibleItems.length : itemsState.length;

    setSkeletonCount((prev) => computeSkeletonCount(previousVisibleCount || prev));
    setItemsState([]);
    setHasMore(false);
    setIsApplyingFilters(true);
    setIsRefreshing(true);
    void refreshItems().finally(() => {
      setIsRefreshing(false);
      setIsApplyingFilters(false);
    });
  }, [activeCollectionId, filtersKey, hasActiveFilters, itemsState.length, refreshItems, visibleItems.length]);

  const handleLoadMore = useCallback(async () => {
    if (activeTab !== "items") return;
    if (isApplyingFilters) return;
    if (isLoadingMore || !hasMore) return;
    setIsLoadingMore(true);
    try {
      const { items: nextItems, hasMore: nextHasMore } = await loadPage(itemsState.length);
      setItemsState((prev) => {
        const existingIds = new Set(prev.map((item) => item.id));
        const merged = [...prev];
        for (const item of nextItems) {
          if (!existingIds.has(item.id)) {
            merged.push(item);
          }
        }
        return merged;
      });
      setHasMore(nextHasMore);
    } catch (error) {
      console.error(error);
      toast({
        title: "Unable to load more items",
        description: "Please try again shortly.",
        variant: "destructive",
      });
    } finally {
      setIsLoadingMore(false);
    }
  }, [activeTab, hasMore, isApplyingFilters, isLoadingMore, itemsState.length, loadPage, toast]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    if (!hasMore) return;
    if (activeTab !== "items") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          void handleLoadMore();
        }
      },
      { rootMargin: "200px" },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [activeTab, handleLoadMore, hasMore]);

  const handleCopyLink = useCallback(async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast({
        title: "Link copied",
        description: "Share link copied to your clipboard.",
      });
    } catch (error) {
      toast({
        title: "Unable to copy link",
        description: "Please try again or copy manually.",
        variant: "destructive",
      });
    }
  }, [shareUrl, toast]);

  const handleFilterChange = (months: string[]) => {
    setSelectedMonths(months);
  };

  const handleTagChange = (tags: Tag[]) => {
    setSelectedTags(tags);
  };

  const handleDownloadAllImages = async (item: (typeof itemsState)[0]) => {
    posthog.capture("download_all_images", {
      distinctId: session?.user.email ?? session?.user.id,
      plan: item.id,
      item: item?.title,
      campaign: item.campaign,
      timestamp: new Date().toISOString(),
    });

    const param = encodeURIComponent(JSON.stringify(item.files.filter((f) => f.type === "image").map((f) => f.key)));
    const url = `/api/images/all?keys=${param}&name=${item?.title}-images.zip`;
    window.open(url, "_blank");
  };

  const handleDownloadAllFiles = async (item: (typeof itemsState)[0]) => {
    posthog.capture("download_all_files", {
      distinctId: session?.user.email ?? session?.user.id,
      plan: item.id,
      item: item?.title,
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
      distinctId: session?.user.email ?? session?.user.id,
      fileId: file.id,
      fileName: file.name,
      fileKey: file.key,
      plan: item.id,
      item: item?.title,
      campaign: item.campaign,
      timestamp: new Date().toISOString(),
    });
  };

  const headerTopBar = useMemo(
    () =>
      preview && (breadcrumbItems?.length || createLink || shareUrl) ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>{breadcrumbItems && breadcrumbItems.length > 0 ? <Breadcrumb items={breadcrumbItems} /> : null}</div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleCopyLink} disabled={!shareUrl}>
              <Copy className="mr-2 h-4 w-4" />
              Copy share link
            </Button>
            {createLink ? (
              <Button asChild size="sm">
                <Link href={createLink}>
                  <Plus className="mr-2 h-4 w-4" />
                  Create Item
                </Link>
              </Button>
            ) : null}
          </div>
        </div>
      ) : undefined,
    [breadcrumbItems, createLink, handleCopyLink, preview, shareUrl],
  );

  return (
    <div>
      <LibraryHeader
        campaign={campaign}
        handleFilterChange={handleFilterChange}
        handleTagChange={handleTagChange}
        items={visibleItems.map((item) => ({ tags: item.tags, month: item.month === null ? undefined : item.month }))}
        searchQuery={searchQuery}
        selectedTags={selectedTags}
        selectedMonths={selectedMonths}
        tags={headerTags}
        setSearchQuery={setSearchQuery}
        topBar={headerTopBar}
        offsetTop={preview}
      />
      <div className={cn("space-y-6 pt-10 md:pt-[180px]", preview && "md:pt-[225px]")}>
        {showTabs && (
          <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full md:w-auto">
            <TabsList>
              <TabsTrigger value="items">Items</TabsTrigger>
              <TabsTrigger value="collections">Collections</TabsTrigger>
            </TabsList>
          </Tabs>
        )}
        {activeTab === "items" ? (
          <>
            {activeCollectionId ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-muted px-4 py-3 text-sm">
                <span className="flex items-center gap-2">
                  <span className="text-muted-foreground">Collection</span>
                  <span className="font-medium text-foreground">{activeCollection?.name ?? "Selected collection"}</span>
                </span>
                <Button variant="secondary" size="sm" onClick={handleClearCollection} className="gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  View all items
                </Button>
              </div>
            ) : null}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
              {shouldShowSkeleton
                ? Array.from({ length: skeletonCount }).map((_, index) => (
                    <Card key={`skeleton-${index}`} className="flex flex-col overflow-hidden">
                      <Skeleton className="aspect-video w-full" />
                      <CardContent className="space-y-3 p-4">
                        <Skeleton className="h-6 w-3/4" />
                        <div className="flex flex-wrap gap-2">
                          <Skeleton className="h-5 w-20 rounded-full" />
                          <Skeleton className="h-5 w-14 rounded-full" />
                        </div>
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-2/3" />
                      </CardContent>
                      <CardFooter className="flex items-center justify-between gap-2 p-4">
                        <Skeleton className="h-9 w-28" />
                        <Skeleton className="h-9 w-9 rounded-full" />
                      </CardFooter>
                    </Card>
                  ))
                : visibleItems.map((item) => {
                    const monthBadgeLabel = item.month !== null ? monthLabelByValue.get(item.month.toString()) : undefined;

                    return (
                      <Card key={item.id} className={cn("relative flex flex-col overflow-hidden", item.rewardAccessible && "border-[1px] border-amber-400/30")}>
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
                              <h2 className="text-xl font-bold">{item?.title}</h2>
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
                          <Link href={preview ? "#" : `${campaign.campaign.name?.toLocaleLowerCase().replaceAll(" ", "-")}/items/${item.id}`}>
                            <h3 className="mb-2 line-clamp-1 text-lg font-semibold hover:underline">{item?.title}</h3>
                          </Link>
                          <div className="mb-2 flex flex-wrap items-center justify-between gap-y-2">
                            <div className="flex flex-wrap gap-1">
                              {monthBadgeLabel && (
                                <Badge variant="outline" className="text-xs capitalize">
                                  {monthBadgeLabel} {item.year}
                                </Badge>
                              )}
                              {item.rewardAccessible && (
                                <Badge variant="outline" className="gap-1 bg-amber-400 text-xs capitalize text-orange-950">
                                  <Gift className="h-3 w-3" />
                                  Reward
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
                                <Button variant="outline" size="sm" disabled={preview}>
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
                            <Button variant="outline" size="sm" asChild disabled={preview} className={cn(preview && "pointer-events-none opacity-50")}>
                              <Link href={`${campaign.campaign.name?.toLocaleLowerCase().replaceAll(" ", "-")}/items/${item.id}`}>
                                <Eye className="mr-1 h-4 w-4" />
                                Open
                              </Link>
                            </Button>
                          </div>
                        </CardFooter>
                      </Card>
                    );
                  })}
            </div>

            {visibleItems.length === 0 && !isRefreshing && !shouldShowSkeleton && (
              <div className="py-12 text-center">
                <ImageIcon className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-medium">No items found</h3>
                <p className="mt-2 text-sm text-muted-foreground">You do not have any reward yet.</p>
              </div>
            )}

            <div ref={sentinelRef} className="flex items-center justify-center py-6 text-sm text-muted-foreground">
              {shouldShowSkeleton || visibleItems.length === 0 ? null : isRefreshing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Refreshing items...
                </>
              ) : isLoadingMore ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading more items...
                </>
              ) : hasMore ? null : (
                "You reached the end"
              )}
            </div>
          </>
        ) : showTabs ? (
          <LibraryCollections collections={collectionsList} isLoading={false} error={null} onSelectCollection={handleSelectCollection} activeCollectionId={activeCollectionId} />
        ) : null}
      </div>
    </div>
  );
}
