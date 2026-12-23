# Design Decisions

## 1. Architecture

### Backend API as the single entry point

The React client communicates only with the Catalogly backend for product and enquiry operations. The backend handles product retrieval, filtering, search, validation and email delivery.

### Layer-based backend structure

Routes, controllers, services, validations, providers and middleware are maintained in separate folders to keep responsibilities clear and the code easy to maintain.

### Replaceable providers

Product data and email delivery are implemented behind provider interfaces. This allows replacing Fake Store API or SMTP without changing the business logic.

## 2. Product Catalogue

- Fake Store API is used as the initial product data source.
- Product-provider requests use a 10-second timeout so stalled upstream calls
  fail with a gateway timeout instead of hanging indefinitely.
- Five featured product IDs are configurable through environment variables.
- Products are mapped to a consistent internal product model.
- Category products are sorted by rating descending, then rating count
  descending.
- Search supports case-insensitive partial matching across title, description and category.
- Category filtering and product ranking are handled by the backend.

## 3. Enquiry Flow

- The form requires name, email, message and product ID; phone is optional.
- Zod validates request data on the backend, with client-side validation for better user experience.
- Phone numbers may contain formatting characters but cannot exceed 15 digits.
- The API confirms the product ID through the product repository before
  sending; the email includes the product title.
- Enquiry submissions are limited to five requests per client IP per
  15-minute window using an in-memory, per-process store.
- Enquiries are sent to the configured sales email using SMTP.
- Mailpit is used for local email testing.
- Success is returned only after the email provider accepts the message.
- Enquiries are not stored in a database.

## 4. Error Handling and Security

- Centralized error handling provides consistent API responses.
- External product API requests time out after 10 seconds.
- Loading, empty and error states are handled on the client; skeletons reduce
  layout shifts while product, category and search data loads.
- Product images that fail to load use a local placeholder.
- Helmet, CORS and per-IP enquiry rate limiting provide basic API protection.
- Environment variables are validated at startup.
- Secrets are kept in server environment variables and excluded from Git.

## 5. Testing and CI

- Vitest is used for unit and integration tests.
- Supertest is used for backend API testing.
- External services are mocked where appropriate in automated tests.
- Mailpit is used for local email integration testing.
- GitHub Actions runs client and server linting, formatting checks, tests,
  type checks, production builds and dependency audits with a high-severity
  threshold for pull requests to `main` and pushes to `main`. Client and
  server checks run as independent jobs.
- CI validates code changes but does not perform deployment.

## 6. Assumptions and Scope

- Fake Store API is sufficient for the initial catalogue.
- No database is required for the MVP.
- Authentication and authorization are not required.
- Shopping cart, checkout, payments, inventory and order management are out of scope.
- Local email testing is sufficient; real outbound email is not enabled by default.
- Deployment and production hosting are not part of this assessment.

## 7. Future Improvements

1. Replace Fake Store API with a production catalogue service.
2. Integrate a production email provider such as Amazon SES.
3. Add database persistence for enquiries if required.
4. Move pagination to the API and add caching as the catalogue grows.
5. Add production monitoring and automated end-to-end tests.
6. Use a shared rate-limit store when deploying multiple server instances.
7. Add authenticated SMTP/TLS support before connecting an authenticated
   production mail relay such as Amazon SES.
8. Configure TLS termination and certificate renewal before exposing the app
   over public HTTPS.

## 8. Implemented Work

- **Application setup:** React/TypeScript client with routing and a Node.js/
  TypeScript API with validated environment configuration, request logging,
  centralized errors, a health endpoint, and graceful shutdown. Mailpit runs
  locally through Docker Compose.
- **Catalogue:** Backend endpoints provide featured products, categories,
  category products, search, and product details. The server validates and
  normalizes upstream data; the client includes home, category, search, and
  product-detail pages.
- **Additional UI improvements:** Responsive header and footer, a global
  search field that opens query-specific results, skeleton loading, and a
  local fallback image for unavailable product images. Product cards display
  rating, review count, price, and a **View Details** action instead of cart
  behavior.
- **Browsing UX:** Category and search results use client-side pagination
  (eight products per page) because the API returns complete result lists.
  Category sorting is client-side: default top-rated, price low-to-high,
  price high-to-low, or rating high-to-low; changing the sort resets the page.
  Product detail pages show only API-provided fields; inventory, specifications
  and cart data are not invented.
- **Container deployment:** Docker Compose builds the client and API for a
  single host. Nginx serves the client and proxies `/api` over a private
  Compose network; only the client port is published. The API trusts one proxy
  hop in Compose so enquiry rate limiting can use the browser's client IP.
- **AWS deployment boundary:** The Compose stack is compatible with EC2 and
  defaults to Mailpit for captured enquiries. Mailpit ports bind to loopback.
  TLS is not configured, and the current SMTP adapter supports host/port only.
- **Enquiries:** The API validates name, email, message, optional phone and
  product ID; it confirms the product exists before sending email. Unknown
  IDs return `404`; messages include the product title and enquiry text.
  Provided phone numbers are limited to 15 digits.
- **Upstream errors:** Rate limits and temporary server failures return `503`;
  invalid upstream responses return `502`.
- **Reliability:** Upstream product requests time out after 10 seconds.
  Search ignores out-of-order responses. Enquiries are limited to five
  requests per client IP per 15 minutes; excess requests return `429`.
- **API documentation and verification:** OpenAPI YAML and Swagger UI
  document the APIs. The client has 43 passing tests and the server has 39;
  lint, formatting, type checks, and production builds pass.
