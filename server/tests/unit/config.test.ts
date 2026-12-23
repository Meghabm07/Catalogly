import { describe, expect, it } from "vitest";
import { loadAppConfig } from "../../src/config/app.config.js";

describe("loadAppConfig", () => {
  it("loads a valid configuration", () => {
    expect(loadAppConfig({ PORT: "4000", NODE_ENV: "test" })).toEqual({
      port: 4000,
      smtpHost: "localhost",
      smtpPort: 1025,
      salesInbox: "sales@example.test",
      productsApiBaseUrl: "https://fakestoreapi.com",
      featuredProductIds: [1, 2, 3, 4, 5],
      nodeEnv: "test",
      clientOrigin: "http://localhost:5173",
      trustProxyHops: 0,
    });
  });

  it("rejects an invalid port", () => {
    expect(() => loadAppConfig({ PORT: "not-a-port" })).toThrow(/Invalid PORT/);
  });

  it("rejects an invalid environment", () => {
    expect(() => loadAppConfig({ NODE_ENV: "staging" })).toThrow(
      /Invalid NODE_ENV/,
    );
  });

  it("rejects an invalid client origin", () => {
    expect(() => loadAppConfig({ CLIENT_ORIGIN: "not-a-url" })).toThrow(
      /CLIENT_ORIGIN/,
    );
  });

  it("configures trusted proxy hops explicitly", () => {
    expect(loadAppConfig({ TRUST_PROXY_HOPS: "1" }).trustProxyHops).toBe(1);
    expect(() => loadAppConfig({ TRUST_PROXY_HOPS: "invalid" })).toThrow(
      /TRUST_PROXY_HOPS/,
    );
  });

  it("rejects invalid SMTP configuration", () => {
    expect(() => loadAppConfig({ SMTP_PORT: "invalid" })).toThrow(
      /Invalid SMTP_PORT/,
    );
    expect(() => loadAppConfig({ SALES_INBOX: "not-an-email" })).toThrow(
      /SALES_INBOX/,
    );
  });

  it("rejects invalid featured product IDs", () => {
    expect(() => loadAppConfig({ FEATURED_PRODUCT_IDS: "1,2,3,4" })).toThrow(
      /FEATURED_PRODUCT_IDS/,
    );
    expect(() => loadAppConfig({ FEATURED_PRODUCT_IDS: "1,2,3,4,4" })).toThrow(
      /FEATURED_PRODUCT_IDS/,
    );
  });
});
