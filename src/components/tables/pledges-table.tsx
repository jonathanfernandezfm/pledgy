"use client";

import { format } from "date-fns";
import { ArrowUpDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Download, Filter, MoreHorizontal, Search, Star, Users } from "lucide-react";
import { useMemo, useState } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { generateColorFromString } from "@/lib/utils";
import { type PledgeFormatted } from "@/schemas/UserPatreon";

type SortField = "name" | "tierName" | "startTime" | "consecutiveMonths";
type SortDirection = "asc" | "desc";

interface PledgesTableProps {
  pledges: PledgeFormatted[];
}

export function PledgesTable({ pledges }: PledgesTableProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<SortField>("consecutiveMonths");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [tierFilter, setTierFilter] = useState<string>("all");
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  // Handle sort
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  // Get tier badge color
  const getTierBadge = (tier: string) => {
    if (tier === "" || !tier) return <Badge className="bg-muted text-muted-foreground">None</Badge>;
    const color = generateColorFromString(tier);
    return <Badge style={{ backgroundColor: tier === "None" ? "000" : color, color: "black" }}>{tier}</Badge>;
  };

  // Filter and sort patrons
  const filteredPatrons = useMemo(() => {
    return pledges
      .filter(
        (patron) =>
          (patron.name.toLowerCase().includes(searchQuery.toLowerCase()) || patron.email.toLowerCase().includes(searchQuery.toLowerCase())) && (tierFilter === "all" || patron.tierName === tierFilter),
      )
      .sort((a, b) => {
        const direction = sortDirection === "asc" ? 1 : -1;

        switch (sortField) {
          case "name":
            return a.name.localeCompare(b.name) * direction;
          case "tierName":
            return a.tierName?.localeCompare(b.tierName) * direction;
          case "startTime":
            return (new Date(a.startTime).getTime() - new Date(b.startTime).getTime()) * direction;
          case "consecutiveMonths":
            return (a.monthsAsPatron - b.monthsAsPatron) * direction;
          default:
            return 0;
        }
      });
  }, [searchQuery, tierFilter, sortField, sortDirection]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredPatrons.length / pageSize);
  const paginatedPatrons = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredPatrons.slice(startIndex, startIndex + pageSize);
  }, [filteredPatrons, currentPage, pageSize]);

  // Pagination controls
  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  };

  // Get unique tiers for filter
  const uniqueTiers = Array.from(new Set(pledges.map((patron) => patron.tierName)));

  return (
    <Card>
      <CardContent className="p-0">
        <div className="border-b p-4">
          <div className="flex flex-col justify-between gap-4 sm:flex-row">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input type="search" placeholder="Search patrons..." className="pl-8" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            </div>
            <div className="flex flex-wrap gap-2">
              <Select value={tierFilter} onValueChange={setTierFilter}>
                <SelectTrigger className="w-fit">
                  <SelectValue placeholder="Tier" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Tiers</SelectItem>
                  {uniqueTiers
                    .filter((tier) => !!tier)
                    .sort()
                    .map((tier, index) => (
                      <SelectItem key={`${tier}-${index}`} value={tier}>
                        {getTierBadge(tier)}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>

              <Button variant="outline" size="sm" className="h-full">
                <Filter className="mr-2 h-4 w-4" />
                More Filters
              </Button>

              <Button variant="outline" size="sm" className="h-full">
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
            </div>
          </div>
        </div>

        <div className="max-h-[calc(100vh-350px)] overflow-x-auto">
          <Table>
            <TableHeader className="sticky top-0 z-10 bg-background">
              <TableRow>
                <TableHead className="w-[50px]"></TableHead>
                <TableHead>
                  <Button variant="ghost" onClick={() => handleSort("name")} className="flex items-center font-medium">
                    Name
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>Email</TableHead>
                <TableHead>
                  <Button variant="ghost" onClick={() => handleSort("tierName")} className="flex items-center font-medium">
                    Tier
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>
                  <Button variant="ghost" onClick={() => handleSort("startTime")} className="flex items-center font-medium">
                    Start Month
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>
                  <Button variant="ghost" onClick={() => handleSort("consecutiveMonths")} className="flex items-center font-medium">
                    Months Subscribed
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>Loyalty Reward</TableHead>
                <TableHead className="w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedPatrons.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="py-8 text-center">
                    <div className="flex flex-col items-center justify-center text-muted-foreground">
                      <Users className="mb-2 h-12 w-12" />
                      <h3 className="text-lg font-medium">No patrons found</h3>
                      <p className="text-sm">Try adjusting your search or filters.</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedPatrons.map((patron) => (
                  <TableRow key={patron.email} className="group">
                    <TableCell>
                      <Avatar>
                        <AvatarImage src={patron.thumbnail || "/placeholder.svg"} alt={patron.name} />
                        <AvatarFallback>
                          {patron.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{patron.name}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm text-muted-foreground">{patron.email}</div>
                    </TableCell>
                    <TableCell>{getTierBadge(patron.tierName)}</TableCell>
                    <TableCell>
                      <div className="text-sm">{format(patron.startTime, "MMMM yyyy")}</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <span className="font-medium">{patron.monthsAsPatron}</span>
                        {patron.monthsAsPatron >= 12 && <Star className="ml-1 h-4 w-4 fill-yellow-500 text-yellow-500" />}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {!patron.reward?.month && <Badge className="ml-2 bg-muted text-muted-foreground">No Reward</Badge>}
                        {patron.reward?.month && (
                          <Badge className="ml-2 bg-green-500 text-black">
                            {patron.reward.month} {patron.reward.year}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-center">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                              <span className="sr-only">More options</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>View Details</DropdownMenuItem>
                            <DropdownMenuItem>Send Message</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>View Rewards</DropdownMenuItem>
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
        {/* Pagination Controls */}
        <CardFooter className="flex items-center justify-between border-t px-6 py-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">
              Showing {paginatedPatrons.length > 0 ? (currentPage - 1) * pageSize + 1 : 0} to {Math.min(currentPage * pageSize, filteredPatrons.length)} of {filteredPatrons.length} patrons
            </span>
            <Select
              value={pageSize.toString()}
              onValueChange={(value) => {
                setPageSize(Number(value));
                setCurrentPage(1); // Reset to first page when changing page size
              }}
            >
              <SelectTrigger className="h-8 w-[80px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="25">25</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectContent>
            </Select>
            <span className="text-sm text-muted-foreground">per page</span>
          </div>

          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => goToPage(1)} disabled={currentPage === 1}>
              <ChevronsLeft className="h-4 w-4" />
              <span className="sr-only">First page</span>
            </Button>
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1}>
              <ChevronLeft className="h-4 w-4" />
              <span className="sr-only">Previous page</span>
            </Button>

            <span className="mx-2 text-sm">
              Page {currentPage} of {totalPages}
            </span>

            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages}>
              <ChevronRight className="h-4 w-4" />
              <span className="sr-only">Next page</span>
            </Button>
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => goToPage(totalPages)} disabled={currentPage === totalPages}>
              <ChevronsRight className="h-4 w-4" />
              <span className="sr-only">Last page</span>
            </Button>
          </div>
        </CardFooter>
      </CardContent>
    </Card>
  );
}
