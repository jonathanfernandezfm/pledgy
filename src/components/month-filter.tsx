"use client";

import { Calendar, Check, ChevronsUpDown } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export const MONTH_OPTIONS = [
  { value: "0", label: "January" },
  { value: "1", label: "February" },
  { value: "2", label: "March" },
  { value: "3", label: "April" },
  { value: "4", label: "May" },
  { value: "5", label: "June" },
  { value: "6", label: "July" },
  { value: "7", label: "August" },
  { value: "8", label: "September" },
  { value: "9", label: "October" },
  { value: "10", label: "November" },
  { value: "11", label: "December" },
] as const;

type MonthFilterProps = {
  selectedMonths: string[];
  onFilterChange?: (selectedMonths: string[]) => void;
};

export default function MonthFilter({ selectedMonths, onFilterChange }: MonthFilterProps) {
  const [open, setOpen] = React.useState(false);

  const handleSelect = (month: string) => {
    let updated: string[];
    if (selectedMonths.includes(month)) {
      updated = selectedMonths.filter((item) => item !== month);
    } else {
      updated = [...selectedMonths, month];
    }
    if (onFilterChange) {
      onFilterChange(updated);
    }
  };

  return (
    <div className="w-full space-y-4 md:w-auto">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" role="combobox" aria-expanded={open} className="relative h-full w-full justify-between pl-9 text-sm text-muted-foreground md:w-[240px]">
            <Calendar className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            {selectedMonths.length > 0 ? `${selectedMonths.length} month${selectedMonths.length > 1 ? "s" : ""} selected` : "Filter by month"}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0 md:w-[250px]">
          <Command>
            <CommandInput placeholder="Search month..." />
            <CommandList>
              <CommandEmpty>No month found.</CommandEmpty>
              <CommandGroup className="max-h-64 overflow-auto">
                {MONTH_OPTIONS.map((month) => (
                  <CommandItem key={month.value} value={month.value} onSelect={() => handleSelect(month.value)}>
                    <Check className={cn("mr-2 h-4 w-4", selectedMonths.includes(month.value) ? "opacity-100" : "opacity-0")} />
                    {month.label}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
