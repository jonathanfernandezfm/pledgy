import { z } from "zod";

export const months = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"] as const;
export const status = ["draft", "published"] as const;

export const CreateItemSchema = z.object({
  campaign: z.string().optional(),
  title: z.string().optional(),
  description: z.string().optional(),
  permanent: z.boolean().optional(),
  startDate: z.date().optional(),
  endDate: z.date().optional(),
  month: z.enum(months).optional(),
  year: z.number().int().optional(),
  images: z.string().array(),
  files: z.string().array(),
  status: z.string(),
  isReward: z.boolean().optional(),
  tier: z.array(z.string()).default([]),
  rewardTier: z.array(z.string()).default([]),
  tags: z.string().array().default([]),
  collections: z.array(z.string()).default([]),
});
