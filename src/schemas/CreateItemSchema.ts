import { z } from "zod";

export const months = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"] as const;

export const CreateItemSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  startDate: z.date(),
  endDate: z.date(),
  month: z.enum(months),
  year: z.number().int(),
});
