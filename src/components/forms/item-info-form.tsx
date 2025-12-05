"use client";

import { TagInput } from "@/components/tags-input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { DatePicker } from "@/components/ui/date-picker";
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { capitalize, cn } from "@/lib/utils";
import { useBilling } from "@/providers/billing-provider";
import { usePatreon } from "@/providers/user-provider";
import { type CreateItemSchema, months } from "@/schemas/CreateItemSchema";
import { Check, ChevronsUpDown, Crown, X } from "lucide-react";
import { type UseFormReturn } from "react-hook-form";
import { type z } from "zod";

type CollectionOption = {
  id: string;
  name: string;
};

export default function ItemInfoForm({ form, collections }: { form: UseFormReturn<z.infer<typeof CreateItemSchema>>; collections: CollectionOption[] }) {
  const { creator } = usePatreon();
  const { product, unlimited } = useBilling();

  const planName = product?.name?.toLowerCase() ?? "";
  const loyaltyRewardEnabled = planName.includes("pro") || planName.includes("plus");

  return (
    <div className="space-y-6">
      <FormField
        control={form.control}
        name="title"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Title</FormLabel>
            <FormControl>
              <Input placeholder="Title" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="description"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Description</FormLabel>
            <FormControl>
              <Textarea placeholder="Description" rows={10} {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="tags"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tags</FormLabel>
            <FormControl>
              <TagInput value={field.value} onChange={field.onChange} maxTags={10} maxLength={40} placeholder="Add tags (press Enter after each tag)" onBlur={field.onBlur} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Access Tiers Multi-Select */}
      <FormField
        control={form.control}
        name="tier"
        render={({ field }) => (
          <FormItem className="flex flex-col">
            <FormLabel>Access Tiers</FormLabel>
            <Popover>
              <PopoverTrigger asChild>
                <FormControl>
                  <Button variant="outline" role="combobox" className={cn("w-full justify-between", !field.value.length && "text-muted-foreground")}>
                    {field.value.length > 0 ? `${field.value.length} tier${field.value.length > 1 ? "s" : ""} selected` : "Select tiers"}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </FormControl>
              </PopoverTrigger>
              <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
                <Command>
                  <CommandInput placeholder="Search tiers..." />
                  <CommandList>
                    <CommandEmpty>No tier found.</CommandEmpty>
                    <CommandGroup>
                      {creator.tiers?.map((tier) => (
                        <CommandItem
                          value={tier.id}
                          key={tier.id}
                          onSelect={() => {
                            const newValue = [...field.value];
                            const index = newValue.indexOf(tier.id);
                            if (index === -1) {
                              newValue.push(tier.id);
                            } else {
                              newValue.splice(index, 1);
                            }
                            field.onChange(newValue);
                          }}
                        >
                          <Check className={cn("mr-2 h-4 w-4", field.value.includes(tier.id) ? "opacity-100" : "opacity-0")} />
                          {tier?.title}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {field.value.map((tier) => {
                const tierObj = creator.tiers?.find((t) => t.id === tier);
                return (
                  <Badge key={tier} variant="secondary" className="px-2 py-1">
                    {tierObj?.title ?? tier}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="ml-1 h-4 w-4 p-0"
                      onClick={() => {
                        const newValue = field.value.filter((t) => t !== tier);
                        field.onChange(newValue);
                      }}
                    >
                      <X className="h-3 w-3" />
                      <span className="sr-only">Remove {tierObj?.title ?? tier}</span>
                    </Button>
                  </Badge>
                );
              })}
            </div>
            <FormDescription>Select which patron tiers can access this item</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="collections"
        render={({ field }) => (
          <FormItem className="flex flex-col">
            <FormLabel>Collections</FormLabel>
            <Popover>
              <PopoverTrigger asChild>
                <FormControl>
                  <Button variant="outline" role="combobox" className={cn("w-full justify-between", !field.value.length && "text-muted-foreground")}>
                    {field.value.length > 0 ? `${field.value.length} collection${field.value.length > 1 ? "s" : ""} selected` : "Select collections"}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </FormControl>
              </PopoverTrigger>
              <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
                <Command>
                  <CommandInput placeholder="Search collections..." />
                  <CommandList>
                    <CommandEmpty>{collections.length === 0 ? "No collections available." : "No collection found."}</CommandEmpty>
                    <CommandGroup>
                      {collections.map((collection) => (
                        <CommandItem
                          value={collection.id}
                          key={collection.id}
                          onSelect={() => {
                            const newValue = [...field.value];
                            const index = newValue.indexOf(collection.id);
                            if (index === -1) {
                              newValue.push(collection.id);
                            } else {
                              newValue.splice(index, 1);
                            }
                            field.onChange(newValue);
                          }}
                        >
                          <Check className={cn("mr-2 h-4 w-4", field.value.includes(collection.id) ? "opacity-100" : "opacity-0")} />
                          {collection.name}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {field.value.map((collectionId) => {
                const selectedCollection = collections.find((collection) => collection.id === collectionId);

                return (
                  <Badge key={collectionId} variant="secondary" className="px-2 py-1">
                    {selectedCollection?.name ?? collectionId}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="ml-1 h-4 w-4 p-0"
                      onClick={() => {
                        const newValue = field.value.filter((value) => value !== collectionId);
                        field.onChange(newValue);
                      }}
                    >
                      <X className="h-3 w-3" />
                      <span className="sr-only">Remove {selectedCollection?.name ?? collectionId}</span>
                    </Button>
                  </Badge>
                );
              })}
            </div>
            <FormDescription>Organize this item into one or more collections.</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="permanent"
        render={({ field }) => (
          <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
            <FormControl>
              <Checkbox checked={field.value} onCheckedChange={field.onChange} disabled={!loyaltyRewardEnabled && !unlimited} className="mt-0.5" />
            </FormControl>
            <div className="space-y-1 leading-none">
              <div className="flex items-center gap-2">
                <FormLabel>Permanent</FormLabel>
                {!loyaltyRewardEnabled && !unlimited && (
                  <Badge className="mt-0 bg-yellow-400 py-0 text-yellow-900">
                    <Crown className="mr-1 h-3 w-3" /> Plus +
                  </Badge>
                )}
              </div>
              <FormDescription>Mark this item as permanent. This will make it available to all subscribers.</FormDescription>
            </div>
          </FormItem>
        )}
      />

      {!form.watch("permanent") && (
        <>
          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="startDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Start date</FormLabel>
                  <FormControl>
                    <div>
                      <DatePicker {...field} />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="endDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>End date</FormLabel>
                  <FormControl>
                    <div>
                      <DatePicker {...field} />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="month"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Month</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value ?? undefined}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a month" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {months.map((month) => (
                        <SelectItem key={month} value={month}>
                          {capitalize(month)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="year"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Year</FormLabel>
                  <FormControl>
                    <Input placeholder="2025" type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </>
      )}
      <FormField
        control={form.control}
        name="isReward"
        render={({ field }) => (
          <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
            <FormControl>
              <Checkbox checked={field.value} onCheckedChange={field.onChange} disabled={!loyaltyRewardEnabled && !unlimited} className="mt-0.5" />
            </FormControl>
            <div className="space-y-1 leading-none">
              <div className="flex items-center gap-2">
                <FormLabel>Loyalty Reward</FormLabel>
                {!loyaltyRewardEnabled && !unlimited && (
                  <Badge className="mt-0 bg-yellow-400 py-0 text-yellow-900">
                    <Crown className="mr-1 h-3 w-3" /> Plus +
                  </Badge>
                )}
              </div>
              <FormDescription>Mark this item as available for loyalty rewards</FormDescription>
            </div>
          </FormItem>
        )}
      />

      {form.watch("isReward") && (
        <FormField
          control={form.control}
          name="rewardTier"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Loyalty Reward Tiers</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button variant="outline" role="combobox" className={cn("w-full justify-between", !field.value.length && "text-muted-foreground")}>
                      {field.value.length > 0 ? `${field.value.length} tier${field.value.length > 1 ? "s" : ""} selected` : "Select reward tiers"}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
                  <Command>
                    <CommandInput placeholder="Search tiers..." />
                    <CommandList>
                      <CommandEmpty>No tier found.</CommandEmpty>
                      <CommandGroup>
                        {creator.tiers?.map((tier) => (
                          <CommandItem
                            value={tier.id}
                            key={tier.id}
                            onSelect={() => {
                              const newValue = [...field.value];
                              const index = newValue.indexOf(tier.id);
                              if (index === -1) {
                                newValue.push(tier.id);
                              } else {
                                newValue.splice(index, 1);
                              }
                              field.onChange(newValue);
                            }}
                          >
                            <Check className={cn("mr-2 h-4 w-4", field.value.includes(tier.id) ? "opacity-100" : "opacity-0")} />
                            {tier?.title}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {field.value.map((tier) => {
                  const tierObj = creator.tiers?.find((t) => t.id === tier);
                  return (
                    <Badge key={tier} variant="secondary" className="px-2 py-1">
                      {tierObj?.title ?? tier}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="ml-1 h-4 w-4 p-0"
                        onClick={() => {
                          const newValue = field.value.filter((t) => t !== tier);
                          field.onChange(newValue);
                        }}
                      >
                        <X className="h-3 w-3" />
                        <span className="sr-only">Remove {tierObj?.title ?? tier}</span>
                      </Button>
                    </Badge>
                  );
                })}
              </div>
              <FormDescription>Select which patron tiers will receive this as a loyalty reward</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      )}
    </div>
  );
}
