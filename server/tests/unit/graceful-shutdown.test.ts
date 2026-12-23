import { EventEmitter, once } from "node:events";
import { createServer, get } from "node:http";
import { describe, expect, it } from "vitest";
import {
  closeHttpServer,
  registerShutdownHandlers,
} from "../../src/utils/graceful-shutdown.js";

describe("closeHttpServer", () => {
  it("waits for in-flight requests before resolving", async () => {
    const server = createServer((_req, res) => {
      setTimeout(() => res.end("finished"), 25);
    });
    server.listen(0, "127.0.0.1");
    await once(server, "listening");

    const address = server.address();
    if (!address || typeof address === "string") {
      throw new Error("Expected an IP socket address");
    }

    const requestReceived = once(server, "request");
    const responseFinished = new Promise<void>((resolve, reject) => {
      const request = get(
        `http://127.0.0.1:${address.port}`,
        { agent: false },
        (response) => {
          response.resume();
          response.on("end", resolve);
        },
      );
      request.on("error", reject);
    });

    await requestReceived;
    const shutdown = closeHttpServer(server, "SIGTERM");

    await responseFinished;
    await shutdown;

    expect(server.listening).toBe(false);
  });

  it("shuts down when SIGTERM is received", async () => {
    const server = createServer();
    const signals = new EventEmitter();
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    registerShutdownHandlers(server, signals);

    const closed = once(server, "close");
    signals.emit("SIGTERM");
    await closed;

    expect(server.listening).toBe(false);
  });
});
