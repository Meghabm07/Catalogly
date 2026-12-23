import { z } from 'zod'
import { apiClient } from './apiClient'

export const EnquiryRequestSchema = z.object({
  productId: z.number().int().positive(),
  name: z.string().trim().min(1, 'Name is required.').max(100),
  email: z.string().trim().email('Enter a valid email address.').max(254),
  phone: z.preprocess(
    (phone) =>
      typeof phone === 'string' && phone.trim() === '' ? undefined : phone,
    z
      .string()
      .trim()
      .min(7, 'Enter a valid phone number.')
      .max(30, 'Phone number is too long.')
      .regex(/^\+?[0-9().\-\s]+$/, 'Enter a valid phone number.')
      .refine(
        (phone) => phone.replace(/\D/g, '').length >= 7,
        'Enter a valid phone number.',
      )
      .refine(
        (phone) => phone.replace(/\D/g, '').length <= 15,
        'Phone number cannot exceed 15 digits.',
      )
      .optional(),
  ),
  message: z.string().trim().min(1, 'Message is required.').max(2000),
})

export const EnquiryResponseSchema = z.object({
  message: z.string().min(1),
})

export type EnquiryRequest = z.infer<typeof EnquiryRequestSchema>

export const enquiryApi = {
  submit: (enquiry: EnquiryRequest) =>
    apiClient.post('enquiries', enquiry, EnquiryResponseSchema),
}
