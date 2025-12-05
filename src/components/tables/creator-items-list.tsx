"use client";

import { format } from "date-fns";
import { ArrowUpDown, Calendar, Download, Edit, Eye, FileText, Filter, Gift, ImageIcon, MoreHorizontal, Search, Tag, Trash2, Upload } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";

import deleteItem from "@/actions/delete-item";
import publishItem from "@/actions/publish-item";
import unpublishItem from "@/actions/unpublish-item";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { getImagesLink } from "@/lib/utils";
import { months } from "@/schemas/CreateItemSchema";
import { type File, type Item } from "@prisma/client";
import { useRouter } from "next/navigation";
import { toast } from "@/hooks/use-toast";

interface CreatorItemsListProps {
  items: (Item & { files: File[] })[];
}

type SortField = "title" | "startDate" | "month" | "status";
type SortDirection = "asc" | "desc";

export function CreatorItemsList({ items }: CreatorItemsListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [sortField, setSortField] = useState<SortField>("startDate");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  // const [statusFilter, setStatusFilter] = useState<string>("all");
  const [monthFilter, setMonthFilter] = useState<string>("all");
  const [, startTransition] = useTransition();
  const router = useRouter();

  // Handle item selection
  const toggleItemSelection = (itemId: string) => {
    setSelectedItems((prev) => (prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]));
  };

  // Handle select all
  const toggleSelectAll = () => {
    if (selectedItems.length === filteredItems.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(filteredItems.map((item) => item.id));
    }
  };

  // Handle sort
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const handleDelete = (id?: string) => {
    toast({
      title: "Deleting...",
      description: "Please wait while we delete the selected items.",
    });

    startTransition(async () => {
      if (id) {
        await deleteItem(id);
        setSelectedItems([]);
        return;
      }

      for (const itemId of selectedItems) {
        await deleteItem(itemId);
        setSelectedItems([]);
      }

      toast({
        title: "Deleted",
        description: "The selected items have been deleted.",
      });
    });
  };

  async function handlePublish(id?: string) {
    toast({
      itemID: "publishing",
      title: "Publishing...",
      description: "Please wait while we publish the selected items.",
    });

    startTransition(async () => {
      if (id) {
        await publishItem({ itemId: id });
        setSelectedItems([]);
        return;
      }

      for (const itemId of selectedItems) {
        await publishItem({ itemId });
        setSelectedItems([]);
      }

      toast({
        title: "Published",
        description: "The selected items have been published.",
      });
    });
  }

  async function handleUnpublish(id?: string) {
    toast({
      title: "Unpublishing...",
      description: "Please wait while we unpublish the selected items.",
    });

    startTransition(async () => {
      if (id) {
        await unpublishItem({ itemId: id });
        setSelectedItems([]);
        return;
      }

      for (const itemId of selectedItems) {
        await unpublishItem({ itemId });
        setSelectedItems([]);
      }

      toast({
        title: "Unpublished",
        description: "The selected items have been unpublished.",
      });
    });
  }

  // Filter items based on search query and filters
  const filteredItems = items
    .filter(
      (item) =>
        // (item?.title?.toLowerCase().includes(searchQuery.toLowerCase()) || item.description?.toLowerCase().includes(searchQuery.toLowerCase())) &&
        // (statusFilter === "all" || item.status === statusFilter) && // TODO STATUS FOR ITEMS
        monthFilter === "all" || months[item.month!] === monthFilter,
    )
    .sort((a, b) => {
      const direction = sortDirection === "asc" ? 1 : -1;

      switch (sortField) {
        case "title":
          return a?.title && b?.title ? a?.title.localeCompare(b?.title) * direction : 0;
        case "startDate":
          return a.startDate && b.startDate ? (a.startDate.getTime() - b.startDate.getTime()) * direction : 0;
        case "month":
          const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
          return a.month && b.month ? (months.indexOf(a.month.toString()) - months.indexOf(b.month.toString())) * direction : 0;
        // case "status":
        //   return a.status.localeCompare(b.status) * direction;
        default:
          return 0;
      }
    });

  // Get unique months and statuses for filters
  const uniqueMonths = Array.from(new Set(items.map((item) => item.month).filter((s) => s !== null)));
  // const uniqueStatuses = Array.from(new Set(items.map((item) => item.status)));

  return (
    <Card>
      <CardContent className="p-0">
        <div className="border-b p-4">
          <div className="flex flex-col justify-between gap-4 sm:flex-row">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input type="search" placeholder="Search items..." className="pl-8" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            </div>
            <div className="flex flex-wrap gap-2">
              {/* <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[130px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  {uniqueStatuses.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select> */}

              <Select value={monthFilter} onValueChange={setMonthFilter}>
                <SelectTrigger className="w-[130px]">
                  <SelectValue placeholder="Month" className="capitalize" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Months</SelectItem>
                  {uniqueMonths.map((month) => (
                    <SelectItem key={month} value={months[month] as string} className="capitalize">
                      {months[month]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button variant="outline" size="sm" className="h-auto">
                <Filter className="mr-2 h-4 w-4" />
                More Filters
              </Button>
            </div>
          </div>

          {selectedItems.length > 0 && (
            <div className="mt-4 flex items-center justify-between rounded-md bg-muted/50 p-2">
              <span className="text-sm">
                {selectedItems.length} item{selectedItems.length !== 1 && "s"} selected
              </span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => handlePublish()}>
                  <Upload className="mr-2 h-4 w-4" />
                  Publish
                </Button>
                <Button variant="destructive" className="" size="sm" onClick={() => handleDelete()}>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </Button>
              </div>
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[40px]">
                  <Checkbox
                    checked={filteredItems.length > 0 && selectedItems.length === filteredItems.length}
                    onCheckedChange={toggleSelectAll}
                    aria-label="Select all"
                    onClick={(e) => e.stopPropagation()}
                  />
                </TableHead>
                <TableHead className="w-[50px]"></TableHead>
                <TableHead>
                  <Button variant="ghost" onClick={() => handleSort("title")} className="flex items-center font-medium">
                    Name
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>
                  <Button variant="ghost" onClick={() => handleSort("startDate")} className="flex items-center font-medium">
                    Dates
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>
                  <Button variant="ghost" onClick={() => handleSort("month")} className="flex items-center font-medium">
                    Month/Year
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>
                  <Button variant="ghost" onClick={() => handleSort("status")} className="flex items-center font-medium">
                    Status
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>Tiers & Rewards</TableHead>
                <TableHead>Content</TableHead>
                <TableHead className="w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="py-8 text-center">
                    <div className="flex flex-col items-center justify-center text-muted-foreground">
                      <ImageIcon className="mb-2 h-12 w-12" />
                      <h3 className="text-lg font-medium">No items found</h3>
                      <p className="text-sm">Try adjusting your search or filters.</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredItems.map((item) => (
                  <TableRow key={item.id} className="group cursor-pointer" onClick={() => router.push(`/creator/items/preview/${item.id}`)}>
                    <TableCell>
                      <Checkbox
                        checked={selectedItems.includes(item.id)}
                        onCheckedChange={() => toggleItemSelection(item.id)}
                        aria-label={`Select ${item?.title}`}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="relative h-10 w-10 overflow-hidden rounded-md bg-muted">
                        {item.files.find((f) => f.type === "image") ? (
                          <Image src={getImagesLink(item.files.find((f) => f.type === "image")?.url) ?? "/placeholder.svg"} alt={item?.title ?? "Item images"} fill className="object-cover" />
                        ) : (
                          <div className="flex h-full items-center justify-center">
                            <ImageIcon className="h-5 w-5 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <div className="font-medium">{item?.title}</div>
                        {item.isReward && (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger>
                                <Gift className="ml-1 h-4 w-4 text-amber-300" />
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Loyalty Reward</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}
                      </div>
                      <div className="line-clamp-1 text-sm text-muted-foreground">{item.description}</div>
                    </TableCell>
                    <TableCell>
                      {item.startDate && (
                        <div className="flex min-w-[180px] items-center">
                          <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                          <div>
                            <div className="text-sm">{format(item.startDate, "MMM d, yyyy")}</div>
                            {item.endDate && !item.startDate.toDateString().includes(item.endDate.toDateString()) && (
                              <div className="text-sm text-muted-foreground">to {format(item.endDate, "MMM d, yyyy")}</div>
                            )}
                          </div>
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="text-sm capitalize">
                        {months[item.month!]} {item.year}
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={item.status} />
                    </TableCell>
                    <TableCell>
                      <div className="space-y-2">
                        <div className="flex flex-wrap">
                          <div className="mr-2 flex items-center text-xs text-muted-foreground">
                            <Tag className="mr-1 h-3 w-3" />
                            Access:
                          </div>
                          {item.tier.length} tiers
                        </div>

                        {item.isReward && (
                          <div className="flex flex-wrap">
                            <div className="mr-2 flex items-center text-xs text-muted-foreground">
                              <Gift className="mr-1 h-3 w-3" />
                              Reward:
                            </div>
                            {item.rewardTier.length} tiers
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1">
                          <ImageIcon className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{item.files.filter((f) => f.type === "image").length}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <FileText className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{item.files.filter((f) => f.type === "file").length}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          asChild
                          className="h-8 w-8"
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                        >
                          <Link href={`/creator/items/preview/${item.id}`}>
                            <Eye className="h-4 w-4" />
                            <span className="sr-only">View</span>
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          asChild
                          className="h-8 w-8"
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                        >
                          <Link href={`/creator/items/${item.id}`}>
                            <Edit className="h-4 w-4" />
                            <span className="sr-only">Edit</span>
                          </Link>
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                              <span className="sr-only">More options</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.stopPropagation();
                                if (item.status === "draft") void handlePublish(item.id);
                                else void handleUnpublish(item.id);
                              }}
                            >
                              {item.status === "draft" ? (
                                <>
                                  <Upload className="mr-2 h-4 w-4" />
                                  Publish
                                </>
                              ) : (
                                <>
                                  <Download className="mr-2 h-4 w-4" />
                                  Unpublish
                                </>
                              )}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-red-600"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDelete(item.id);
                              }}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
