# Product Catalogue - Design

## 1. Architecture

- **Client:** React + TypeScript web app.
- **Backend:** Node.js + TypeScript JSON API.
- **Product source:** backend adapter for Fake Store API.
- **Email:** replaceable email adapter; local SMTP capture for development.

The client talks only to the backend. The backend owns product filtering,
featured-product selection, input validation and email delivery.
The server handles SIGINT and SIGTERM by draining active HTTP requests before
closing connections after a bounded timeout.

## 2. Client

- Home: five products selected by configured product IDs.
- Category: show the five highest-rated products in that category first, then
  the remaining products; do not duplicate products.
- Search: submit a term and show matching results.
- Ignore out-of-order search responses so only the latest submitted term
  controls the visible results.
- Product: show details and the enquiry form.
- Show loading, empty and error states.

## 3. Backend API

- `GET /api/products/featured` — return configured featured products.
- `GET /api/categories` — available categories.
- `GET /api/categories/:category/products` — category products, highest-rated
  first.
- `GET /api/products/search?q=...` — search title, description and category.
- `GET /api/products/:id` — product details.
- `POST /api/enquiries` — validate details, confirm the product exists, and
  send an enquiry with the product title.

Enquiry body: `{ productId, name, email, phone }`. Return success only after
the email provider accepts the message. Return clear client errors for invalid
input and server errors when a provider fails.
Limit each client IP to five enquiry submissions per 15-minute window.
Product-provider requests have a 10-second timeout.
Product and category endpoints use separate routers. Validate product IDs and
category path parameters with Zod before their controllers run. Register the
search route before the product ID route. Serve its OpenAPI documentation in
Swagger UI at `/api-docs` and the raw specification at `/api-docs.json`.

## 4. Boundaries and Data Flow

- A `ProductRepository` fetches and normalizes Fake Store API data. Client requests never access the external API directly.
- A `FeaturedProducts` setting supplies the five home-page product IDs.
- Category products are ranked by rating by the backend.
- An `EmailSender` interface sends validated enquiry details to the configured sales inbox. Use local SMTP capture in development; another provider can be added without changing the client.
- Read API URLs, featured IDs, sales inbox and SMTP settings from environment configuration.

## 5. Validation

- Test product filtering, category ranking and configured featured products.
- Test enquiry validation and provider success/failure.
- Test the main client flows and run the app locally with the documented setup.

## 6. Local Setup

From a clean checkout, `npm run setup` at the repository root installs the
client and server dependencies and starts Mailpit. Start the server and client
with `npm run server` and `npm run client` in separate terminals. The complete
steps and local URLs are in the repository README.
