# Catalogly

## Run locally

Requirements: Node.js with npm, and Docker Compose.

From the repository root, run one setup command:

```sh
npm run setup
```

This installs both apps from their lockfiles and starts Mailpit. The server's
local defaults match Mailpit, so no environment-file copy is required to start.
Examples in `client/.env.example` and `server/.env.example` are available for
customization.

Then start the server and client in separate terminals from the repository
root:

```sh
npm run server
```

```sh
npm run client
```

The app is at <http://localhost:5173>, the API health check at
<http://localhost:3001/health>, and the Mailpit inbox at
<http://localhost:8025>. Interactive API documentation is available at
<http://localhost:3001/api-docs>. The host-run server connects to SMTP at
`localhost:1025`. Press Ctrl+C in either app terminal to shut it down
normally; Ctrl+C in the server terminal triggers graceful shutdown of active
requests. To stop Mailpit, run `docker compose down`. If the server is later
run inside Compose, set `SMTP_HOST=mailpit`.
