"use client";

import { Check, ChevronsUpDown } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const months = [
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
];

type MonthFilterProps = {
  onFilterChange?: (selectedMonths: string[]) => void;
};

export default function MonthFilter({ onFilterChange }: MonthFilterProps) {
  const [open, setOpen] = React.useState(false);
  const [selectedMonths, setSelectedMonths] = React.useState<string[]>([]);

  const handleSelect = (month: string) => {
    setSelectedMonths((current) => {
      const updated = current.includes(month) ? current.filter((item) => item !== month) : [...current, month];

      if (onFilterChange) {
        onFilterChange(updated);
      }

      return updated;
    });
  };

  return (
    <div className="space-y-4">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" role="combobox" aria-expanded={open} className="h-full w-full justify-between md:w-[200px]">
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
                {months.map((month) => (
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
