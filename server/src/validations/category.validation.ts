import { z } from "zod";

export const CategoryParamsSchema = z.object({
  category: z.string().trim().min(1).max(100),
});
