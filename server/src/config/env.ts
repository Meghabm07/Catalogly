import { z } from "zod";

export type NodeEnvironment = "development" | "test" | "production";

const EnvironmentSchema = z.object({
  PORT: z
    .string()
    .regex(/^\d+$/, "PORT must contain only digits.")
    .default("3001")
    .transform(Number)
    .pipe(z.number().int().min(1).max(65535)),
  SMTP_HOST: z.string().trim().min(1).default("localhost"),
  SMTP_PORT: z
    .string()
    .regex(/^\d+$/, "SMTP_PORT must contain only digits.")
    .default("1025")
    .transform(Number)
    .pipe(z.number().int().min(1).max(65535)),
  SALES_INBOX: z
    .string()
    .email("SALES_INBOX must be a valid email address.")
    .default("sales@example.test"),
  PRODUCTS_API_BASE_URL: z
    .string()
    .url("PRODUCTS_API_BASE_URL must be a valid URL.")
    .default("https://fakestoreapi.com"),
  FEATURED_PRODUCT_IDS: z
    .string()
    .regex(
      /^\d+(,\d+){4}$/,
      "FEATURED_PRODUCT_IDS must contain five comma-separated IDs.",
    )
    .default("1,2,3,4,5")
    .transform((value) => value.split(",").map(Number))
    .pipe(z.array(z.number().int().positive()).length(5))
    .refine((ids) => new Set(ids).size === ids.length, {
      message: "FEATURED_PRODUCT_IDS must not contain duplicates.",
    }),
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  CLIENT_ORIGIN: z
    .string()
    .url("CLIENT_ORIGIN must be a valid URL.")
    .default("http://localhost:5173"),
  TRUST_PROXY_HOPS: z
    .string()
    .regex(/^\d+$/, "TRUST_PROXY_HOPS must contain only digits.")
    .default("0")
    .transform(Number)
    .pipe(z.number().int().min(0).max(10)),
});

export type Environment = {
  port: number;
  smtpHost: string;
  smtpPort: number;
  salesInbox: string;
  productsApiBaseUrl: string;
  featuredProductIds: number[];
  nodeEnv: NodeEnvironment;
  clientOrigin: string;
  trustProxyHops: number;
};

export function readEnvironment(
  env: NodeJS.ProcessEnv = process.env,
): Environment {
  const result = EnvironmentSchema.safeParse(env);
  if (!result.success) {
    const details = result.error.issues
      .map(
        (issue) =>
          `Invalid ${issue.path.join(".") || "environment"}: ${issue.message}`,
      )
      .join("; ");
    throw new Error(`Invalid server configuration: ${details}`);
  }

  return {
    port: result.data.PORT,
    smtpHost: result.data.SMTP_HOST,
    smtpPort: result.data.SMTP_PORT,
    salesInbox: result.data.SALES_INBOX,
    productsApiBaseUrl: result.data.PRODUCTS_API_BASE_URL,
    featuredProductIds: result.data.FEATURED_PRODUCT_IDS,
    nodeEnv: result.data.NODE_ENV,
    clientOrigin: result.data.CLIENT_ORIGIN,
    trustProxyHops: result.data.TRUST_PROXY_HOPS,
  };
}
