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
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  CLIENT_ORIGIN: z
    .string()
    .url("CLIENT_ORIGIN must be a valid URL.")
    .default("http://localhost:5173"),
});

export type Environment = {
  port: number;
  smtpHost: string;
  smtpPort: number;
  salesInbox: string;
  nodeEnv: NodeEnvironment;
  clientOrigin: string;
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
    nodeEnv: result.data.NODE_ENV,
    clientOrigin: result.data.CLIENT_ORIGIN,
  };
}
