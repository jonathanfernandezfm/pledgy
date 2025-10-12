import { z } from "zod";

export const CreateCollectionSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  description: z.string().max(500).optional().or(z.literal("")),
  image: z.string().url("Enter a valid URL").optional().or(z.literal("")),
});
