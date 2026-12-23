# Product Catalogue - Design

## 1. Architecture

- **Client:** React + TypeScript web app.
- **Backend:** Node.js + TypeScript JSON API.
- **Product source:** backend adapter for Fake Store API.
- **Email:** replaceable email adapter; local SMTP capture for development.

All catalogue and enquiry API calls go to the backend. The backend owns
product filtering, featured-product selection, input validation and email
delivery.
The server handles SIGINT and SIGTERM by draining active HTTP requests before
closing connections after a bounded timeout.

### Architecture diagram

```mermaid
flowchart LR
  subgraph Browser["User browser"]
    UI["React + TypeScript app<br/>typed API client"]
  end

  subgraph EC2["AWS EC2 instance · Docker Compose"]
    HostPort["Published APP_PORT<br/>80 for the EC2 setup"]

    subgraph Network["Private Compose network"]
      Nginx["Client container<br/>Nginx · static SPA · /api proxy"]
      App["Server container<br/>Node.js · Express"]
      Middleware["Helmet · CORS · compression · JSON · logging"]
      ApiRoutes["API route tree"]
      ProductRoutes["Product and category routes"]
      EnquiryRoute["Enquiry route"]
      ProductController["Product controller"]
      EnquiryController["Enquiry controller"]
      ProductService["Product service<br/>featured · category · search"]
      ProductRepository["ProductRepository interface"]
      FakeStoreAdapter["FakeStoreProductRepository"]
      EmailSender["EmailSender interface"]
      SmtpAdapter["SmtpEmailProvider"]
      ErrorHandler["Not-found and error middleware"]
      Mailpit["Mailpit by default<br/>or configured SMTP relay"]

      Nginx -->|"/api reverse proxy"| App
      App --> Middleware
      Middleware --> ApiRoutes
      ApiRoutes --> ProductRoutes
      ApiRoutes --> EnquiryRoute
      ProductRoutes -->|"Zod path validation where required"| ProductController
      EnquiryRoute -->|"Zod body validation · IP rate limit"| EnquiryController
      ProductController --> ProductService
      ProductController --> ProductRepository
      EnquiryController --> ProductRepository
      EnquiryController --> EmailSender
      ProductRepository -. implements .-> FakeStoreAdapter
      EmailSender -. implements .-> SmtpAdapter
      ProductController -. errors .-> ErrorHandler
      EnquiryController -. errors .-> ErrorHandler
    end

    HostPort --> Nginx
  end

  Browser -->|"HTTP / HTTPS · same-origin assets and /api"| HostPort
  Nginx -->|"Static SPA files"| Browser
  FakeStoreAdapter -->|"Product API requests"| FakeStoreAPI["Fake Store API"]
  UI -. "Loads image URLs from product records" .-> FakeStoreImages["Fake Store image host"]
  SmtpAdapter -->|"SMTP · Compose network only"| Mailpit
```

Compose publishes only the client container; the API stays on the private
Compose network. Mailpit's host ports bind to loopback for local inspection
and are not exposed publicly on EC2. Product images are loaded by the browser
from URLs returned in product data.

## 2. Client

- Home: five products selected by configured product IDs.
- Category: show the five highest-rated products in that category first, then
  the remaining products; do not duplicate products. Sort locally by default
  top-rated order, price ascending/descending, or rating descending. Reset to
  page one when the sort changes and paginate in groups of eight.
- Search: submit a term and show matching results, paginated in groups of
  eight. The shared header search opens the results for its query.
- Ignore out-of-order search responses so only the latest submitted term
  controls the visible results.
- Product: show only API-provided details and the enquiry action.
- Product cards show rating, review count, price and a View Details action;
  cart and inventory features are outside the current API scope.
- Use skeleton loading states and a local placeholder when a product image
  cannot be loaded.
- Use a responsive shared header and footer across the client pages.

## 3. Backend API

- `GET /api/products/featured` — return configured featured products.
- `GET /api/categories` — available categories.
- `GET /api/categories/:category/products` — category products, highest-rated
  first, then rating count descending for ties.
- `GET /api/products/search?q=...` — search title, description and category.
- `GET /api/products/:id` — product details.
- `POST /api/enquiries` — validate details, confirm the product exists, and
  send an enquiry with the product title.

Enquiry body: `{ productId, name, email, phone?, message }`. Name, email and
message are required; phone is optional. Return success only after the email
provider accepts the message. Return clear client errors for invalid input,
`502` for invalid upstream responses and `503` when the product provider is
rate-limited or temporarily unavailable.
Limit each client IP to five enquiry submissions per 15-minute window.
Product-provider requests have a 10-second timeout.
Product and category endpoints use separate routers. Validate product IDs and
category path parameters with Zod before their controllers run. Register the
search route before the product ID route. Serve its OpenAPI documentation in
Swagger UI at `/api-docs` and the raw specification at `/api-docs.json`.

## 4. Boundaries and Data Flow

- A `ProductRepository` fetches and normalizes Fake Store API data. Client requests never access the external API directly.
- A `FeaturedProducts` setting supplies the five home-page product IDs.
- Category products are ranked by rating, then rating count descending for
  ties.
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
