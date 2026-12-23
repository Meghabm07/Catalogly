import { z } from "zod";

export const enquirySchema = z.object({
  productId: z.number().int().positive(),
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(254),
  phone: z.preprocess(
    (phone) =>
      typeof phone === "string" && phone.trim() === "" ? undefined : phone,
    z
      .string()
      .trim()
      .min(7)
      .max(30)
      .regex(/^\+?[0-9().\-\s]+$/)
      .refine(
        (phone) => phone.replace(/\D/g, "").length >= 7,
        "Phone number must contain at least 7 digits.",
      )
      .refine(
        (phone) => phone.replace(/\D/g, "").length <= 15,
        "Phone number cannot exceed 15 digits.",
      )
      .optional(),
  ),
  message: z.string().trim().min(1).max(2000),
});

export type EnquiryRequest = z.infer<typeof enquirySchema>;
