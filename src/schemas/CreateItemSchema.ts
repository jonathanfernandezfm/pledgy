import { z } from "zod";

export const months = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"] as const;
export const status = ["draft", "published"] as const;

export const CreateItemSchema = z.object({
  campaign: z.string().optional(),
  title: z.string().min(1),
  description: z.string().min(1),
  startDate: z.date(),
  endDate: z.date(),
  month: z.enum(months),
  year: z.number().int(),
  images: z.string().array(),
  files: z.string().array(),
  status: z.enum(status).optional(),
});
