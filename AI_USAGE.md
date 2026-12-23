# AI Usage

## Assistant and model

- **Assistant:** GitHub Copilot in VS Code.
- **Model:** The exact model identifier is not available in the saved session
  metadata; it is not guessed here.
- **Repository agent instructions:** No repository-specific agent instruction
  files were found. [`task.md`](./task.md) was the project plan/spec;
  [`requirement.md`](./requirement.md) and [`design.md`](./design.md) supplied
  the requirements and architecture.

## Key prompts

These are four concise summaries of the main requests, not verbatim prompts:

1. Initialize the React/TypeScript client and Node.js/TypeScript server using
   the requested project structure and task plan.
2. Keep Fake Store API behind a replaceable server provider; use simple,
   separate product/category routes, Zod validation, and YAML OpenAPI docs.
3. Keep client API calls in the service folder and implement catalogue,
   category, search, and product-detail flows directly in pages.
4. Validate that an enquiry references a real product, bound upstream calls,
   prevent stale search results, rate-limit public enquiries, and verify the
   critical flows with the running client, server, and Mailpit.

## Tools and sources

- Copilot in VS Code and its workspace editing/terminal tools.
- Git, npm, Vitest, ESLint, TypeScript, and Vite.
- Docker Compose and Mailpit for local SMTP testing.
- The integrated browser for live client-flow verification.
- Fake Store API as the configured upstream product source.

## Errors caught and corrected

- An initial phone validation accepted an excessively long number. The user
  reported a 24-digit example; validation was capped at 15 digits on both
  client and server, with regression tests.
- The first root lint check failed because the root scripts invoked nested
  npm scripts without `run`. The command error exposed the issue; the root
  scripts were corrected and lint/type-check were rerun successfully.

## Time estimate for the whole challenge

No activity timer was kept. Session metadata and the work timeline show about
5.5 hours elapsed for the challenge session. My rounded retrospective
allocation is approximately 1 hour for planning and requirements, 2.5 hours
for implementation, 1 hour for testing/integration, and 1 hour for review and
documentation. These are estimates, not measured durations; elapsed time
includes pauses. The user's independent time is not tracked.
