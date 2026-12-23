# Product Catalogue - Requirements

## 1. Project Overview

Build a product catalogue MVP where customers can browse products, search,
view details and submit enquiries.

## 2. Functional Requirements

### FR-01: Homepage

- Display 5 featured products.
- Show each product's image, name and price.

### FR-02: Categories

- Display available categories.
- Show featured products first, then remaining products.

### FR-03: Search

- Search product name, description and category.
- Display matching products only.

### FR-04: Product Details

- Display available product details.
- Provide an enquiry button.

### FR-05: Product Enquiry

- Collect and validate the customer's name, email and message; phone is
  optional.
- Send an email to the sales inbox.
- Show confirmation only after successful submission.

## 3. Non-Functional Requirements

- Maintainable architecture with replaceable product and email providers.
- Handle loading, empty and error states.
- Responsive interface.
- A reviewer can run the app locally in under 10 minutes using the README;
  clean-checkout setup should take one or two commands where practical.
- The server shuts down gracefully on SIGINT and SIGTERM, allowing active
  requests to finish before its shutdown timeout.
- No paid services or committed secrets.

## 4. Technical Constraints

- React web client and Node.js backend; TypeScript preferred.
- Product data must go through the backend, not directly from the client to
  Fake Store API.
- Any included infrastructure must be AWS-compatible.

## 5. Assumptions

- Five featured product IDs are configured.
- Search is case-insensitive and matches title, description and category.
- Enquiry requires name, email and message; phone is optional.
- Local email is captured without sending to a real sales inbox.

## 6. Out of Scope

- Authentication.
- Shopping cart and payments.
- Order management.
