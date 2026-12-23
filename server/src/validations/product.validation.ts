import { z } from "zod";

export const ProductIdParamsSchema = z.object({
  id: z
    .string()
    .regex(/^[1-9]\d*$/, "Product ID must be a positive integer")
    .refine((id) => Number.isSafeInteger(Number(id)), {
      message: "Product ID is too large",
    }),
});
