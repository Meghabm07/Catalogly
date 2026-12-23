import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useProduct } from '../../../hooks/useProduct'
import { EnquiryRequestSchema } from '../../../services/api/enquiryApi'
import type { EnquiryRequest } from '../../../services/api/enquiryApi'
import { enquiryApi } from '../../../services/api/enquiryApi'
import { ProductDetailsSkeleton } from '../../../components/common/Skeletons/Skeletons'
import { ProductImage } from '../../../components/products/ProductImage/ProductImage'
import './EnquiryPage.scss'

type EnquiryFieldErrors = Partial<
  Record<'name' | 'email' | 'phone' | 'message', string>
>

type SubmissionState =
  | { status: 'idle' }
  | { status: 'validation-error'; errors: EnquiryFieldErrors }
  | { status: 'submitting' }
  | { status: 'success' }
  | { status: 'error'; message: string }

type EnquiryFields = Omit<EnquiryRequest, 'productId' | 'phone'> & {
  phone: string
}

export function EnquiryPage() {
  const { id } = useParams()
  const { productId, isValidId, state: productState } = useProduct(id)
  const [fields, setFields] = useState<EnquiryFields>({
    name: '',
    email: '',
    phone: '',
    message: '',
  })
  const [submission, setSubmission] = useState<SubmissionState>({
    status: 'idle',
  })

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const result = EnquiryRequestSchema.safeParse({ productId, ...fields })
    if (!result.success) {
      const errors: EnquiryFieldErrors = {}
      for (const issue of result.error.issues) {
        const field = issue.path[0]
        if (
          (field === 'name' ||
            field === 'email' ||
            field === 'phone' ||
            field === 'message') &&
          !errors[field]
        ) {
          errors[field] = issue.message
        }
      }
      setSubmission({ status: 'validation-error', errors })
      return
    }

    setSubmission({ status: 'submitting' })
    try {
      await enquiryApi.submit(result.data)
      setSubmission({ status: 'success' })
    } catch (error: unknown) {
      setSubmission({
        status: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'The enquiry could not be sent.',
      })
    }
  }

  if (!isValidId) {
    return (
      <section className="enquiry-state">
        <h1>We couldn't find that product</h1>
        <p>The product link is invalid or no longer available.</p>
        <Link className="button button--primary" to="/">
          Back to catalogue
        </Link>
      </section>
    )
  }

  if (productState.status === 'loading') {
    return <ProductDetailsSkeleton label="Loading product details..." />
  }

  if (productState.status === 'error') {
    return (
      <section className="enquiry-state">
        <h1>Unable to start this enquiry</h1>
        <p role="alert">{productState.message}</p>
        <Link
          className="button button--secondary"
          to={`/products/${productId}`}
        >
          Back to product
        </Link>
      </section>
    )
  }

  const { product } = productState

  if (submission.status === 'success') {
    return (
      <section className="enquiry-state enquiry-state--success">
        <p className="enquiry-state__eyebrow">Enquiry received</p>
        <h1>Thank you, {fields.name.trim()}.</h1>
        <p>
          Your enquiry about <strong>{product.title}</strong> has been sent to
          our sales team.
        </p>
        <Link className="button button--primary" to={`/products/${product.id}`}>
          Back to product
        </Link>
      </section>
    )
  }

  const fieldErrors =
    submission.status === 'validation-error' ? submission.errors : {}

  return (
    <div className="enquiry-page">
      <header className="enquiry-header">
        <Link className="enquiry-header__back" to={`/products/${product.id}`}>
          &lt; Back to product
        </Link>
        <p className="enquiry-header__eyebrow">Talk to our team</p>
        <h1>Enquire about this product</h1>
        <p>
          Share your contact details and message, and our sales team will be in
          touch.
        </p>
      </header>

      <section
        aria-labelledby="enquiry-product-heading"
        className="enquiry-product"
      >
        <ProductImage alt="" src={product.image} />
        <div>
          <p className="enquiry-product__eyebrow">Your enquiry is about</p>
          <h2 id="enquiry-product-heading">{product.title}</h2>
        </div>
      </section>

      <form className="enquiry-form" noValidate onSubmit={handleSubmit}>
        <div className="enquiry-form__heading">
          <h2>Your contact details</h2>
          <p>Name, email, and message are required. Phone is optional.</p>
        </div>

        {submission.status === 'validation-error' && (
          <p className="enquiry-form__error" role="alert">
            Please check the highlighted fields.
          </p>
        )}
        {submission.status === 'error' && (
          <p className="enquiry-form__error" role="alert">
            {submission.message}
          </p>
        )}

        <fieldset
          className="enquiry-form__fields"
          disabled={submission.status === 'submitting'}
        >
          <div className="enquiry-form__field">
            <label htmlFor="enquiry-name">Name</label>
            <input
              aria-describedby={
                fieldErrors.name ? 'enquiry-name-error' : undefined
              }
              aria-invalid={Boolean(fieldErrors.name)}
              autoComplete="name"
              id="enquiry-name"
              name="name"
              onChange={(event) => {
                setFields({ ...fields, name: event.currentTarget.value })
                setSubmission({ status: 'idle' })
              }}
              required
              value={fields.name}
            />
            {fieldErrors.name && (
              <span
                className="enquiry-form__field-error"
                id="enquiry-name-error"
              >
                {fieldErrors.name}
              </span>
            )}
          </div>

          <div className="enquiry-form__field">
            <label htmlFor="enquiry-email">Email</label>
            <input
              aria-describedby={
                fieldErrors.email ? 'enquiry-email-error' : undefined
              }
              aria-invalid={Boolean(fieldErrors.email)}
              autoComplete="email"
              id="enquiry-email"
              name="email"
              onChange={(event) => {
                setFields({ ...fields, email: event.currentTarget.value })
                setSubmission({ status: 'idle' })
              }}
              required
              type="email"
              value={fields.email}
            />
            {fieldErrors.email && (
              <span
                className="enquiry-form__field-error"
                id="enquiry-email-error"
              >
                {fieldErrors.email}
              </span>
            )}
          </div>

          <div className="enquiry-form__field">
            <label htmlFor="enquiry-phone">Phone (optional)</label>
            <input
              aria-describedby={
                fieldErrors.phone ? 'enquiry-phone-error' : undefined
              }
              aria-invalid={Boolean(fieldErrors.phone)}
              autoComplete="tel"
              id="enquiry-phone"
              name="phone"
              onChange={(event) => {
                setFields({ ...fields, phone: event.currentTarget.value })
                setSubmission({ status: 'idle' })
              }}
              type="tel"
              value={fields.phone}
            />
            {fieldErrors.phone && (
              <span
                className="enquiry-form__field-error"
                id="enquiry-phone-error"
              >
                {fieldErrors.phone}
              </span>
            )}
          </div>

          <div className="enquiry-form__field">
            <label htmlFor="enquiry-message">Message</label>
            <textarea
              aria-describedby={
                fieldErrors.message ? 'enquiry-message-error' : undefined
              }
              aria-invalid={Boolean(fieldErrors.message)}
              id="enquiry-message"
              name="message"
              onChange={(event) => {
                setFields({ ...fields, message: event.currentTarget.value })
                setSubmission({ status: 'idle' })
              }}
              required
              rows={5}
              value={fields.message}
            />
            {fieldErrors.message && (
              <span
                className="enquiry-form__field-error"
                id="enquiry-message-error"
              >
                {fieldErrors.message}
              </span>
            )}
          </div>
        </fieldset>

        <button
          className="button button--primary enquiry-form__submit"
          disabled={submission.status === 'submitting'}
          type="submit"
        >
          {submission.status === 'submitting' ? 'Sending...' : 'Send enquiry'}
        </button>
      </form>
    </div>
  )
}
