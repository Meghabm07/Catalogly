import { readEnvironment } from "./env.js";
import type { Environment } from "./env.js";

export type AppConfig = Environment;

export function loadAppConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  return readEnvironment(env);
}
