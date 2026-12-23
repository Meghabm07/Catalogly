import { describe, expect, it, vi } from 'vitest'
import { apiClient } from './apiClient'
import { enquiryApi, EnquiryResponseSchema } from './enquiryApi'

describe('enquiry API service', () => {
  it('posts the validated enquiry to the backend', async () => {
    const post = vi
      .spyOn(apiClient, 'post')
      .mockResolvedValue({ message: 'Enquiry sent successfully.' })
    const enquiry = {
      productId: 8,
      name: 'Alex Customer',
      email: 'alex@example.com',
      phone: '+1 (555) 123-4567',
      message: 'I would like to know more about this product.',
    }

    await expect(enquiryApi.submit(enquiry)).resolves.toEqual({
      message: 'Enquiry sent successfully.',
    })
    expect(post).toHaveBeenCalledWith(
      'enquiries',
      enquiry,
      EnquiryResponseSchema,
    )
  })

  it('allows the optional phone field to be omitted', async () => {
    const post = vi
      .spyOn(apiClient, 'post')
      .mockResolvedValue({ message: 'Enquiry sent successfully.' })
    const enquiry = {
      productId: 8,
      name: 'Alex Customer',
      email: 'alex@example.com',
      message: 'I would like to know more about this product.',
    }

    await expect(enquiryApi.submit(enquiry)).resolves.toEqual({
      message: 'Enquiry sent successfully.',
    })
    expect(post).toHaveBeenCalledWith(
      'enquiries',
      enquiry,
      EnquiryResponseSchema,
    )
  })
})
