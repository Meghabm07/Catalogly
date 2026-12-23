# Product Catalogue - Task Breakdown

## 1. Overview

Build a React + TypeScript client and Node.js + TypeScript backend in one
repository. The backend reads products from Fake Store API and sends enquiries
through a replaceable email provider.

## 2. Branch and PR Strategy

- Complete project initialization on `main`; verify both apps run before
  committing it.
- After initialization, develop each feature on its own branch from updated
  `main`, test it, and open a PR targeting `main`.
- Merge prerequisite PRs before starting dependent tasks. Review each PR
  before merging. Do not develop features directly on `main`.
- Suggested branches: `feature/email-provider`, `feature/product-apis`,
  `feature/home-with-categories-page`, `feature/product-search`,
  `feature/product-details`, `feature/product-enquiry`,
  `ci/automated-checks`.

## 3. Development Phases

1. Project initialization
2. Backend foundation and providers
3. Product APIs
4. Frontend foundation
5. Catalogue features
6. Enquiry and email
7. Integration testing and review
8. CI, documentation and submission

## 4. Tasks

### Phase 1: Project Initialization

#### TASK-001: Initialize the Client

**Description:** Set up the React + TypeScript app, routing, base folders,
global styles, responsive design tokens, and only the reusable UI components
needed for the MVP.

**Requirements:** FR-01–FR-04; Requirements §3–4.  
**Dependencies:** None.  
**Files:** `client/` (including `client/.env.example`), root package
scripts/config as needed.  
**Branch/PR:** `main`; include in the initialization commit.

**Completion and verification:**

- Client starts and production-builds.
- ESLint, Prettier, and the test runner are configured and runnable.
- A basic routed app renders at common mobile and desktop widths.
- Run client lint, tests and build.

#### TASK-002: Initialize the Server

**Description:** Set up the Node.js + TypeScript API, environment
configuration, request logging, centralized error handling, health check,
graceful shutdown, and development/test scripts. Use a simple HTTP framework.

**Requirements:** Requirements §3–4.  
**Dependencies:** None.  
**Files:** `server/`, root package scripts/config as needed.  
**Branch/PR:** `main`; include in the initialization commit.

**Completion and verification:**

- Server starts and `GET /health` returns a success response.
- SIGINT and SIGTERM stop accepting requests and allow active requests to
  finish before the shutdown timeout.
- Invalid configuration fails clearly at startup.
- ESLint, Prettier, TypeScript checks and the test runner are runnable.
- Run server lint, tests, type-check and build.

#### TASK-003: Set Up Local Email and Environment

**Description:** Add Docker Compose for Mailpit and configure the server to
use its SMTP service. Add safe example configuration and document local
development commands.

**Requirements:** FR-05; Requirements §3–4.  
**Dependencies:** TASK-002.  
**Files:** `docker-compose.yml`, `client/.env.example`,
`server/.env.example`, `.gitignore`, server configuration.  
**Branch/PR:** `main`; include in the initialization commit.

**Completion and verification:**

- Mailpit starts with Docker Compose; its web inbox is reachable locally.
- SMTP host, port and sales inbox are environment-configured.
- Client example contains only public settings such as `VITE_API_BASE_URL`;
  server example contains backend and SMTP settings.
- Real environment files are ignored by Git; examples contain no secrets.
- When the server runs on the host, configure SMTP for `localhost`; use the
  Mailpit service name if the server is later containerized.
- Verify the configured backend can connect to Mailpit.

### Phase 2: Backend Foundation and Email Provider

#### TASK-004: Implement the Email Provider

**Description:** Add an `EmailSender` boundary and SMTP implementation
configured for Mailpit locally. Surface delivery failures to the caller.

**Requirements:** FR-05; Requirements §3.  
**Dependencies:** TASK-002, TASK-003.  
**Files:** `server/src/email/`, configuration and tests.  
**Branch/PR:** `feature/email-provider`; open a PR to `main`.

**Completion and verification:**

- A test message appears in the local Mailpit inbox.
- SMTP settings and sales inbox come from environment configuration.
- Unit tests cover successful send and provider failure.

### Phase 3: Product APIs

#### TASK-005: Implement Product Provider and APIs

**Description:** Implement a `ProductRepository` that fetches and normalizes
Fake Store API data, reports upstream failures clearly, and exposes the agreed
product API contract:

- `GET /api/products/featured`
- `GET /api/categories`
- `GET /api/categories/:category/products`
- `GET /api/products/search?q=...`
- `GET /api/products/:id`

Keep search and category filtering on the backend. Register the search route
before the `:id` route.

**Requirements:** FR-01–FR-04; Requirements §3–4.  
**Dependencies:** TASK-002.  
**Files:** `server/src/products/` (repository, model, service, routes, tests).  
**Branch/PR:** `feature/product-apis`; open a PR to `main`.

**Completion and verification:**

- Product, rating and category data are normalized behind the repository
  boundary; upstream failures do not return fabricated success results.
- Featured route returns products for the five configured IDs.
- Categories are derived from available products.
- Category route returns highest-rated products first, then remaining
  products, without duplicates.
- Search is case-insensitive across title, description and category; empty
  and unmatched searches are handled explicitly.
- Detail route returns a clear not-found response for an unknown ID.
- Product ID and category path parameters are Zod-validated in the
  validations layer before reaching controllers.
- Upstream product requests time out after 10 seconds and return a clear
  gateway-timeout response when exceeded.
- OpenAPI documentation covers all product and category routes and is
  available through Swagger UI.
- API tests cover each route, filtering, ranking and error responses.

### Phase 4: Frontend Foundation

#### TASK-006: Connect Client to Backend

**Description:** Add a small typed API client and shared loading, empty and
error handling for backend requests. Keep external product API access out of
the client.

**Requirements:** Requirements §3–4.  
**Dependencies:** TASK-001, TASK-005.  
**Files:** `client/src/services/api/`, shared UI components and tests.
**Branch/PR:** `feature/client-api`; open a PR to `main`.

**Completion and verification:**

- Client requests use the configured backend base URL.
- API response and error states render without silent fallback data.
- Tests cover successful and failed API requests.

### Phase 5: Catalogue Features

Build TASK-007 and TASK-008 together after TASK-006 on
`feature/home-with-categories-page`. TASK-009 and TASK-010 may proceed in
parallel once their API contracts are merged.

#### TASK-007: Build the Home Page

**Description:** Display the five configured featured products with image,
name and price. Product tiles link to product details.

**Requirements:** FR-01.  
**Dependencies:** TASK-006.  
**Files:** `client/src/pages/home/`, product tile component,
`client/src/services/api/`, and tests.
**Branch/PR:** `feature/home-with-categories-page`; open a combined PR to
`main` for TASK-007 and TASK-008.

**Completion and verification:**

- Home page displays the backend's featured products.
- Loading, error and fewer-than-five product states are handled.
- Component tests cover featured products and tile navigation.

#### TASK-008: Build Category Browsing

**Description:** Display available categories and category products, with
products ranked by rating and rating count before remaining products.

**Requirements:** FR-02.  
**Dependencies:** TASK-006.  
**Files:** `client/src/pages/categories/`, `client/src/services/api/`, and
tests.
**Branch/PR:** `feature/home-with-categories-page`; open a combined PR to
`main` for TASK-007 and TASK-008.

**Completion and verification:**

- Selecting a category loads only its products.
- Featured and remaining products are distinguishable and not duplicated.
- Loading, empty, invalid-category and error states are handled.
- Tests cover category selection and displayed product groups.

#### TASK-009: Build Product Search

**Description:** Add a search input and button; display only matching results
returned by the backend after the user submits a search.

**Acceptance scenario:** GIVEN a visitor is looking for a specific product and
has entered a search term, WHEN they click the search button, THEN only
products matching that term are shown.

**Requirements:** FR-03.  
**Dependencies:** TASK-006.  
**Files:** `client/src/pages/search/` and tests.
**Branch/PR:** `feature/product-search`; open a PR to `main`.

**Completion and verification:**

- Clicking the search button submits the entered term to the API.
- Empty or whitespace-only input is not submitted.
- Only products returned by the search API are displayed.
- No-results and error states are clear.
- Only the latest submitted search can update the displayed results.
- Tests cover button submission, matching results and empty-results behavior.

#### TASK-010: Build Product Details

**Description:** Add the product detail route and display available product
information, including the enquiry action.

**Requirements:** FR-04.  
**Dependencies:** TASK-006.  
**Files:** `client/src/pages/products/`, product API service, route and tests.
**Branch/PR:** `feature/product-details`; open a PR to `main`.

**Completion and verification:**

- Selecting a tile opens the matching product details.
- Unknown products and request failures show an error state.
- Tests cover detail rendering and unavailable products.

### Phase 6: Enquiry and Email

#### TASK-011: Implement Enquiry API

**Description:** Add `POST /api/enquiries`. Validate product ID, name, email,
message and optional phone; resolve the product ID through the product
repository, then send the enquiry through `EmailSender`.

**Requirements:** FR-05; Requirements §3.  
**Dependencies:** TASK-004, TASK-005.  
**Files:** enquiry controller, route, validation, OpenAPI definition and
integration tests.
**Branch/PR:** `feature/product-enquiry`; combine with TASK-012 in one PR to
`main`.

**Completion and verification:**

- Valid enquiries reach the configured Mailpit inbox.
- Unknown product IDs return `404` and do not send an email.
- The email includes the resolved product title, ID and enquiry message.
- Enquiry submissions are limited to five requests per client IP per
  15-minute window; excess requests return `429`.
- Invalid fields return a client error; email failure returns a server error.
- Success is returned only after the email provider accepts the message.
- Tests cover validation, unknown products, successful send and delivery
  failure.

#### TASK-012: Build Enquiry Form

**Description:** Add the product enquiry form and connect it to the enquiry
API. Show confirmation only after a successful response.

**Requirements:** FR-04–FR-05.  
**Dependencies:** TASK-006, TASK-010, TASK-011.  
**Files:** `client/src/pages/enquiries/`,
`client/src/services/api/enquiryApi.ts`, and tests.
**Branch/PR:** `feature/product-enquiry`; combine with TASK-011 in one PR to
`main`.

**Completion and verification:**

- Name, email and message are required and validated; phone is optional.
- Provided phone numbers contain no more than 15 digits.
- Valid submission shows a thank-you message.
- Validation and delivery errors remain visible; failures never show success.
- Tests cover validation, success and failure.

### Phase 7: Integration Testing and Review

#### TASK-013: Verify Critical User Flows

**Description:** Run the client, backend and Mailpit together; verify the
acceptance criteria end to end and resolve regressions.

**Requirements:** FR-01–FR-05; Requirements §3–4.  
**Dependencies:** TASK-007–TASK-012.  
**Files:** Integration or end-to-end tests, as appropriate.  
**Branch/PR:** `feature/integration-verification`; open a PR to `main`.

**Completion and verification:**

- Verify home, category, search, product details and enquiry flows.
- Verify email appears in Mailpit and provider failure does not show success.
- Run all tests, lint, type-check and production builds.
- Confirm the client never calls Fake Store API directly.

**Verification record (2026-12-23):**

- [x] Live browser walkthrough covered home, category selection and ranking,
      search results, product details, and enquiry submission.
- [x] A synthetic enquiry was confirmed in Mailpit. A separate run against a
      server with unavailable SMTP returned an error and did not show success.
- [x] Client requests used the local API; Fake Store URLs were used only for
      product images, not API requests.
- [x] `npm test` passed (36 client tests, 36 server tests); root lint,
      type-check and production build scripts passed.

### Phase 8: Documentation and Submission

#### TASK-014: Prepare Reviewer Documentation

**Description:** Document setup, decisions, AI usage, time spent and the
submission PR.

**Requirements:** Requirements §3–4 and assessment submission criteria.  
**Dependencies:** TASK-013.  
**Files:** `README.md`, `DECISIONS.md`, `AI_USAGE.md`.  
**Branch/PR:** `docs/submission`; open a PR to `main` and leave it open.

**Completion and verification:**

- A reviewer can run the solution locally in under 10 minutes by following
  the README; clean-checkout setup takes one or two commands where practical,
  including Mailpit.
- Decisions record assumptions, cuts, growth path and next steps.
- AI usage records tools, key prompts, mistakes caught and actual time spent.
- PR description summarizes implementation, tests and trade-offs.

**Documentation verification (2026-12-23):**

- [x] README covers clean setup, local services, environment settings, API
      routes, and project checks.
- [x] `DECISIONS.md` documents MVP assumptions, scope cuts, trade-offs, and
      follow-up work.
- [x] `AI_USAGE.md` records prompt themes, tools, corrections, and current
      session elapsed time.
- [x] Prettier check passed for all updated Markdown files.
- PR creation is pending the user's commit and push of the current changes.

#### TASK-015: Add Continuous Integration

**Description:** Add a GitHub Actions workflow that verifies every pull
request targeting `main` and every push to `main`.

**Requirements:** Requirements §3–4.
**Dependencies:** TASK-001–TASK-014.
**Files:** `.github/workflows/ci.yml`, root scripts and formatting fixes.
**Branch/PR:** `ci/automated-checks`; open a PR to `main`.

**Completion and verification:**

- CI installs client and server dependencies from their lockfiles.
- Client and server checks run independently and include lint, formatting,
  tests, type-checks, production builds, and dependency audits at high
  severity.
- CI does not require Docker Mailpit or network access to the product/email
  providers.
- The workflow passes on a pull request targeting `main`.

#### TASK-016: Polish Responsive Catalogue UI

**Description:** Apply the requested visual refresh and usability improvements
without extending the product or enquiry API scope.

**Requirements:** Additional UX follow-up beyond the core functional
requirements.
**Dependencies:** TASK-007–TASK-012.
**Files:** Client layout, product components, pages, styles, and tests.
**Branch/PR:** `feature/catalogue-ui-refresh`; open a PR to `main`.

**Completion and verification:**

- Refresh the shared header and footer and make the home, category, search,
  product-detail, and enquiry pages responsive.
- Show a local fallback for unavailable product images and skeletons while
  data loads.
- Paginate category and search results on the client at eight products per
  page.
- Show **View Details** rather than cart actions; keep product details limited
  to fields returned by the API.
- Keep product-card action heights and baselines consistent despite varying
  title lengths.

**Verification record (2026-12-23):**

- [x] 40 client tests, lint, formatting, type-check, and production build pass.
- [x] Browser check at 390px confirmed no horizontal overflow.

#### TASK-017: Containerize for AWS EC2

**Description:** Package the client and API so one Docker Compose command
starts both services on a single EC2 host.

**Requirements:** AWS-compatible single-instance deployment requested after
the core functional requirements.
**Dependencies:** TASK-005, TASK-007–TASK-012.
**Files:** Compose file, client/server Dockerfiles, Nginx proxy, runtime
configuration, and deployment documentation.
**Branch/PR:** `feature/aws-ec2-docker-deployment`; open a PR to `main`.

**Completion and verification:**

- `docker compose up --build -d` builds and starts the client, API and local
  Mailpit service.
- Nginx serves the client and proxies `/api` to the API over the private
  Compose network; only the client port is published to the host.
- Container health checks gate startup, and services restart unless stopped.
- Root `.env.example` and README document local Compose usage and EC2
  security-group, port, origin, and SMTP settings.
- The server trusts the configured proxy-hop count so per-IP enquiry limiting
  works through the Nginx proxy.

**Verification record (2026-12-23):**

- [x] Compose configuration validates.
- [x] Docker images build; frontend, proxied `/health`, and `/api/categories`
      return HTTP 200, and all containers report healthy.
- [x] Client (43 tests) and server (39 tests), lint, type-check, formatting,
      and production build checks pass.

#### TASK-018: Add Category Product Sorting

**Description:** Add client-side sort options to category results and reset
pagination when the selected order changes.

- **Requirements:** FR-02.
- **Dependencies:** TASK-008, TASK-016.
- **Files:** Category page, category page tests, and design documentation.
- **Branch/PR:** `feature/product-sorting`; open a PR to `main`.

**Completion and verification:**

- An accessible dropdown offers Default (Top Rated), Price: Low to High,
  Price: High to Low, and Rating: High to Low.
- Products reorder immediately without another API request.
- Changing sort order resets pagination to page one.
- Default ordering retains the API's top-rated-first grouping.
- Tests cover each sort mode and page reset.

**Verification record (2026-12-23):**

- [x] Client (45 tests) and server (39 tests) pass.
- [x] Lint, formatting, type-check, production builds and high-severity
      dependency audits pass.

## 6. Definition of Done

- Meets its listed completion criteria and follows `design.md`.
- Relevant tests pass; lint and TypeScript checks pass.
- Errors are visible and no secrets are committed.
- Required documentation is updated and the feature PR is reviewed.

## 7. Acceptance Coverage

| Requirement           | Implementation                         | Verification                                          |
| --------------------- | -------------------------------------- | ----------------------------------------------------- |
| FR-01 Homepage        | TASK-005, TASK-007                     | Featured API and home-page tests                      |
| FR-02 Categories      | TASK-005, TASK-008                     | Category API and page tests                           |
| FR-03 Search          | TASK-005, TASK-009                     | Search API and page tests                             |
| FR-04 Product details | TASK-005, TASK-010, TASK-012           | Detail and navigation tests                           |
| FR-05 Enquiry         | TASK-003, TASK-004, TASK-011, TASK-012 | Validation, send and failure tests                    |
| Category product sort | TASK-018                               | Category page sort and pagination tests               |
| Requirements §3–4     | TASK-001–TASK-006, TASK-013            | Setup, lint, type-check, build and integration checks |
| CI quality checks     | TASK-015                               | GitHub Actions verifies pull requests and main pushes |
| EC2 Docker deployment | TASK-017                               | Compose builds services and exposes only the client   |
