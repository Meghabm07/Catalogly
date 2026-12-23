import { act, cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import type { Product } from '../../../services/api/productApi'
import { enquiryApi } from '../../../services/api/enquiryApi'
import { productApi } from '../../../services/api/productApi'
import { EnquiryPage } from './EnquiryPage'

const product: Product = {
  id: 8,
  title: 'Lightweight Jacket',
  description: 'A versatile jacket.',
  price: 64.5,
  image: 'https://example.com/jacket.jpg',
  category: 'clothing',
  rating: { rate: 4.4, count: 18 },
}

function renderEnquiryPage() {
  return render(
    <MemoryRouter initialEntries={['/products/8/enquire']}>
      <Routes>
        <Route element={<EnquiryPage />} path="/products/:id/enquire" />
      </Routes>
    </MemoryRouter>,
  )
}

describe('EnquiryPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.spyOn(productApi, 'getProduct').mockResolvedValue(product)
  })

  afterEach(() => {
    cleanup()
  })

  it('validates required fields before making an API request', async () => {
    const user = userEvent.setup()
    const submit = vi.spyOn(enquiryApi, 'submit')

    renderEnquiryPage()

    await screen.findByRole('heading', { name: 'Lightweight Jacket' })
    await user.click(screen.getByRole('button', { name: 'Send enquiry' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Please check the highlighted fields.',
    )
    expect(screen.getByText('Name is required.')).toBeInTheDocument()
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument()
    expect(screen.getByText('Message is required.')).toBeInTheDocument()
    expect(submit).not.toHaveBeenCalled()
  })

  it('shows confirmation only after the enquiry API succeeds', async () => {
    const user = userEvent.setup()
    let resolveSubmission!: (result: { message: string }) => void
    const submit = vi.spyOn(enquiryApi, 'submit').mockReturnValue(
      new Promise((resolve) => {
        resolveSubmission = resolve
      }),
    )

    renderEnquiryPage()

    await screen.findByRole('heading', { name: 'Lightweight Jacket' })
    await user.type(screen.getByLabelText('Name'), 'Alex Customer')
    await user.type(screen.getByLabelText('Email'), 'alex@example.com')
    await user.type(screen.getByLabelText(/Phone/), '+1 (555) 123-4567')
    await user.type(
      screen.getByLabelText('Message'),
      'I would like to know more about this product.',
    )
    await user.click(screen.getByRole('button', { name: 'Send enquiry' }))

    expect(submit).toHaveBeenCalledWith({
      productId: 8,
      name: 'Alex Customer',
      email: 'alex@example.com',
      phone: '+1 (555) 123-4567',
      message: 'I would like to know more about this product.',
    })
    expect(
      screen.queryByRole('heading', { name: 'Thank you, Alex Customer.' }),
    ).not.toBeInTheDocument()

    await act(async () => {
      resolveSubmission({ message: 'Enquiry sent successfully.' })
    })

    expect(
      screen.getByRole('heading', { name: 'Thank you, Alex Customer.' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        (_, element) =>
          element?.tagName === 'P' &&
          element.textContent?.includes(
            'Your enquiry about Lightweight Jacket has been sent',
          ) === true,
      ),
    ).toBeInTheDocument()
  })

  it('submits a valid enquiry when the optional phone is blank', async () => {
    const user = userEvent.setup()
    const submit = vi
      .spyOn(enquiryApi, 'submit')
      .mockResolvedValue({ message: 'Enquiry sent successfully.' })

    renderEnquiryPage()

    await screen.findByRole('heading', { name: 'Lightweight Jacket' })
    await user.type(screen.getByLabelText('Name'), 'Alex Customer')
    await user.type(screen.getByLabelText('Email'), 'alex@example.com')
    await user.type(
      screen.getByLabelText('Message'),
      'I would like to know more about this product.',
    )
    await user.click(screen.getByRole('button', { name: 'Send enquiry' }))

    expect(await screen.findByText('Enquiry received')).toBeInTheDocument()
    expect(submit).toHaveBeenCalledOnce()
    expect(submit.mock.calls[0][0].phone).toBeUndefined()
  })

  it('rejects phone numbers longer than 15 digits', async () => {
    const user = userEvent.setup()
    const submit = vi.spyOn(enquiryApi, 'submit')

    renderEnquiryPage()

    await screen.findByRole('heading', { name: 'Lightweight Jacket' })
    await user.type(screen.getByLabelText('Name'), 'Alex Customer')
    await user.type(screen.getByLabelText('Email'), 'alex@example.com')
    await user.type(screen.getByLabelText(/Phone/), '234234234232342342324234')
    await user.type(
      screen.getByLabelText('Message'),
      'I would like to know more about this product.',
    )
    await user.click(screen.getByRole('button', { name: 'Send enquiry' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Please check the highlighted fields.',
    )
    expect(
      screen.getByText('Phone number cannot exceed 15 digits.'),
    ).toBeInTheDocument()
    expect(submit).not.toHaveBeenCalled()
  })

  it('keeps delivery failures visible and does not show success', async () => {
    const user = userEvent.setup()
    vi.spyOn(enquiryApi, 'submit').mockRejectedValue(
      new Error('Email delivery failed'),
    )

    renderEnquiryPage()

    await screen.findByRole('heading', { name: 'Lightweight Jacket' })
    await user.type(screen.getByLabelText('Name'), 'Alex Customer')
    await user.type(screen.getByLabelText('Email'), 'alex@example.com')
    await user.type(screen.getByLabelText(/Phone/), '+1 (555) 123-4567')
    await user.type(
      screen.getByLabelText('Message'),
      'I would like to know more about this product.',
    )
    await user.click(screen.getByRole('button', { name: 'Send enquiry' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Email delivery failed',
    )
    expect(
      screen.queryByRole('heading', { name: 'Thank you, Alex Customer.' }),
    ).not.toBeInTheDocument()
  })

  it('shows product loading failures without displaying the form', async () => {
    vi.spyOn(productApi, 'getProduct').mockRejectedValue(
      new Error('Catalogue API is unavailable'),
    )

    renderEnquiryPage()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Catalogue API is unavailable',
    )
    expect(
      screen.queryByRole('button', { name: 'Send enquiry' }),
    ).not.toBeInTheDocument()
  })
})
