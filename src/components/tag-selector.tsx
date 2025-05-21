"use client";

import { Tag, X } from "lucide-react";
import * as React from "react";

import { Badge } from "@/components/ui/badge";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export type Tag = {
  id: string;
  name: string;
};

interface TagSelectorProps {
  tags: Tag[];
  selectedTags: Tag[];
  onChange: (tags: Tag[]) => void;
  placeholder?: string;
  emptyMessage?: string;
  className?: string;
  disabled?: boolean;
}

export function TagSelector({ tags, selectedTags, onChange, placeholder = "Select tags...", emptyMessage = "No tags found.", className, disabled = false }: TagSelectorProps) {
  const [open, setOpen] = React.useState(false);

  const handleUnselect = (tag: Tag) => {
    onChange(selectedTags.filter((s) => s.id !== tag.id));
  };

  const handleSelect = (tag: Tag) => {
    if (selectedTags.some((s) => s.id === tag.id)) {
      onChange(selectedTags.filter((s) => s.id !== tag.id));
    } else {
      onChange([...selectedTags, tag]);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <div
          className={cn(
            "relative flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background md:w-[250px]",
            disabled && "cursor-not-allowed opacity-50",
            className,
          )}
        >
          <div className="flex flex-wrap gap-1">
            {selectedTags.length > 0 ? (
              selectedTags.map((tag) => (
                <Badge key={tag.id} variant="secondary" className="flex items-center gap-1 py-0">
                  {tag.name}
                  <button
                    type="button"
                    className="rounded-full outline-none ring-offset-background focus:ring-2 focus:ring-ring focus:ring-offset-2"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleUnselect(tag);
                    }}
                    disabled={disabled}
                  >
                    <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                    <span className="sr-only">Remove {tag.name}</span>
                  </button>
                </Badge>
              ))
            ) : (
              <span className="pl-6 text-sm text-muted-foreground">
                <Tag className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                {placeholder}
              </span>
            )}
          </div>
        </div>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0" align="start">
        <Command>
          <CommandInput placeholder="Search tags..." />
          <CommandList>
            <CommandEmpty>{emptyMessage}</CommandEmpty>
            <CommandGroup>
              {tags.map((tag) => {
                const isSelected = selectedTags.some((s) => s.id === tag.id);
                return (
                  <CommandItem key={tag.id} value={tag.name} onSelect={() => handleSelect(tag)}>
                    <div
                      className={cn(
                        "mr-2 flex h-4 w-4 items-center justify-center rounded-sm border border-primary",
                        isSelected ? "bg-primary text-primary-foreground" : "opacity-50 [&_svg]:invisible",
                      )}
                    >
                      <svg className="h-3 w-3" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
                        <path d="M20 6L9 17l-5-5" />
                      </svg>
                    </div>
                    <span className="capitalize">{tag.name}</span>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
