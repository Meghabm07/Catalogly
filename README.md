# Catalogly

Catalogly is a product-catalogue MVP. Customers can browse featured and
category products, search the catalogue, view product details, and send an
enquiry to the sales inbox.

## Requirements

- Node.js and npm
- Docker Compose

## Stack choices

The client uses React with TypeScript for component-based UI development and
type-checked API data. The backend uses Node.js with TypeScript for its
asynchronous HTTP and provider integrations, while keeping the same language
across the client and server. This stack was selected from the options allowed
by the challenge.

## Run locally

From the repository root, run:

```sh
npm run setup
```

This installs the client and server dependencies from their lockfiles and
starts Mailpit. The default server configuration connects to the local Mailpit
instance, so no environment files are needed for a standard local run.
The clean-checkout setup is designed to take under 10 minutes; dependency
downloads and the initial Mailpit image pull depend on your network.


Run below command to start both client and server concurrently from the root directory

```sh
npm run dev
```

Or start the backend and client in separate terminals, from the repository root:

```sh
npm run server
```

```sh
npm run client
```

Open the client at <http://localhost:5173>. Useful local endpoints:

| Service              | URL                                   |
| -------------------- | ------------------------------------- |
| Client               | <http://localhost:5173>               |
| API health           | <http://localhost:3001/health>        |
| Swagger UI           | <http://localhost:3001/api-docs>      |
| Raw OpenAPI document | <http://localhost:3001/api-docs.json> |
| Mailpit inbox        | <http://localhost:8025>               |

Enquiries are captured in Mailpit and are not sent to a real sales inbox.
Press Ctrl+C in the server terminal for graceful shutdown. Stop Mailpit when
you are done with:

```sh
docker compose down
```

## Docker Compose and AWS EC2

The root Compose file builds the client and API containers. Nginx serves the
client and reverse-proxies `/api` to the server over Compose's private network;
only the client port is published. Mailpit is included for captured enquiry
emails, with its host ports bound to loopback.

Run the containers locally:

```sh
cp .env.example .env
docker compose up --build -d
```

Open <http://localhost:8080>. Check service status with
`docker compose ps`, view logs with `docker compose logs -f client server`,
and stop the stack with `docker compose down`. Compose exposes the Mailpit
inbox at <http://localhost:8026>; the SMTP host port is 1026, both bound to
loopback so the container stack can coexist with the host-based setup.

For an EC2 deployment:

1. Launch a Linux EC2 instance with Docker Engine and the Docker Compose
   plugin installed, then clone the repository.
2. Configure its security group to allow SSH only from your admin IP and TCP
   port 80 from intended visitors. Do not expose ports 3001, 1025 or 8025.
3. Copy `.env.example` to `.env`. Set `APP_PORT=80` and set `CLIENT_ORIGIN` to
   the exact public origin, such as `http://<EC2-public-DNS>`. Keep
   `TRUST_PROXY_HOPS=1` for the direct EC2-to-Nginx setup. Keep `.env` on the
   instance only; it is ignored by Git.
4. Start and verify the stack:

   ```sh
   docker compose up --build -d
   docker compose ps
   curl http://<EC2-public-DNS>/health
   ```

The API container is not published to the EC2 host; the browser reaches it
through Nginx. Compose restarts containers unless stopped. HTTPS and domain
certificates are not configured here; for public production use, terminate
TLS with an AWS load balancer or a TLS-enabled reverse proxy and set
`CLIENT_ORIGIN` to the HTTPS origin. If adding another trusted proxy hop,
update `TRUST_PROXY_HOPS` and restrict direct access to the instance.

The Compose defaults route enquiry email to Mailpit. The current SMTP adapter
supports host and port configuration only; an authenticated relay such as
Amazon SES requires adding SMTP authentication/TLS configuration before use.

## Configuration

The checked-in `.env.example` files document the supported settings:

- Root `.env.example`: Docker Compose host port, CORS origin, proxy hops,
  Mailpit ports, product API, featured IDs and SMTP host/port.
- `server/.env.example`: API port, client origin, product API URL, featured
  product IDs, trusted proxy hops, SMTP connection and sales inbox.
- `client/.env.example`: backend API base URL.

To customize settings, copy the examples to `server/.env` and
`client/.env`, then edit the local files. `.env` files are ignored by Git.
When the server runs on the host, use `SMTP_HOST=localhost`; use
`SMTP_HOST=mailpit` only when the server itself runs inside Docker Compose.

## API overview

- `GET /api/products/featured`
- `GET /api/categories`
- `GET /api/categories/:category/products`
- `GET /api/products/search?q=...`
- `GET /api/products/:id`
- `POST /api/enquiries`

The client sends requests only to the backend. The backend currently reads
catalogue data through its Fake Store API adapter; that provider boundary can
be replaced without making the client depend on the upstream service.
Product-provider requests are aborted after 10 seconds and return `504` on
timeout. Enquiry submissions require an existing product and are limited to
five requests per client IP per 15 minutes. The limit uses an in-memory store
per server process; use a shared store before running multiple server
instances.

## Additional client experience

- The responsive header and footer are shared across pages; the header search
  opens results for the entered query.
- Product, category, and search loading states use skeletons, and unavailable
  product images use a bundled placeholder.
- Search and category product lists paginate on the client at eight products
  per page because the current API returns complete result lists.
- Product cards show rating, review count, price, and **View Details**. Product
  details only display fields returned by the API; cart, inventory, and
  specification data are outside the current API scope.

## Checks

Run the client and server test suites, lint, type-check, and production builds
from the repository root:

```sh
npm test
npm run lint
npm run format:check
npm run typecheck
npm run build
```

GitHub Actions runs independent client and server jobs for pull requests
targeting `main` and pushes to `main`. Both jobs run lint, formatting, tests,
type checks and production builds, and fail dependency audits at high or
critical severity. They do not require Docker, Mailpit, or live product/email
providers.

## Architecture and project notes

See [design.md](./design.md) for the architecture and API design,
[DECISIONS.md](./DECISIONS.md) for MVP trade-offs and follow-up work, and
[AI_USAGE.md](./AI_USAGE.md) for the AI assistance record.
