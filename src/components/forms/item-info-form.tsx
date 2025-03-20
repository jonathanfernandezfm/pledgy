"use client";

import { DatePicker } from "@/components/ui/date-picker";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { capitalize } from "@/lib/utils";
import { type CreateItemSchema, months } from "@/schemas/CreateItemSchema";
import { type UseFormReturn } from "react-hook-form";
import { type z } from "zod";

export default function ItemInfoForm({
  form,
}: {
  form: UseFormReturn<z.infer<typeof CreateItemSchema>, any, undefined>;
}) {
  return (
    <div className="flex-1">
      <FormField
        control={form.control}
        name="title"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Title</FormLabel>
            <FormControl>
              <Input placeholder="shadcn" {...field} />
            </FormControl>
            <FormDescription>
              This is the display name of your item.
            </FormDescription>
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
              <Textarea placeholder="shadcn" {...field} />
            </FormControl>
            <FormDescription>
              This is the description of your item.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
      <div className="flex gap-4">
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
              <FormDescription>
                The date from when the item is available.
              </FormDescription>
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
              <FormDescription>
                The date to when the item is available.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
      <FormField
        control={form.control}
        name="month"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Month</FormLabel>
            <Select
              onValueChange={field.onChange}
              defaultValue={field.value ?? undefined}
            >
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
            <FormDescription>
              This is the month of subscription which the item relates to. Can
              be used later for royalty rewards.
            </FormDescription>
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
              <Input placeholder="2025" {...field} />
            </FormControl>
            <FormDescription>
              This is the year of the subscription which the item relates to.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
