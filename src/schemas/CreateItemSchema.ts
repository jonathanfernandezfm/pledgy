import { z } from "zod";

export const months = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"] as const;

export const CreateItemSchema = z.object({
  campaign: z.string().optional(),
  title: z.string().min(1),
  description: z.string().min(1),
  startDate: z.date(),
  endDate: z.date(),
  month: z.enum(months),
  year: z.number().int(),
  images: z
    .instanceof(File)
    .refine((file) => file.size < 5000000, {
      message: "File can't be bigger than 5MB.",
    })
    .refine((file) => ["image/jpeg", "image/png", "image/jpg"].includes(file.type), {
      message: "File format must be either jpg, jpeg lub png.",
    })
    .array(),
  mainImage: z.string().optional(),
  files: z
    .instanceof(File)
    .refine((file) => file.size < 1500000000, {
      message: "File can't be bigger than 1.5GB.",
    })
    .array(),
});
