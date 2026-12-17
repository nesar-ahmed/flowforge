import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/**
 * Path to apps/api/.env. Works from both src/ and dist/ because both
 * nest under apps/api at the same depth.
 */
export const apiEnvFilePath = fileURLToPath(new URL('../../.env', import.meta.url));

/**
 * Loads apps/api/.env into process.env when present. Variables that are
 * already defined in the environment take precedence over the file.
 */
export function loadApiEnv(): void {
  if (existsSync(apiEnvFilePath)) {
    process.loadEnvFile(apiEnvFilePath);
  }
}
