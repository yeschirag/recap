import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import { fileURLToPath } from 'node:url';
import { parseServerEnv, type ServerEnv } from './env.js';

export function loadServerEnv(): ServerEnv {
  const envFile = fileURLToPath(new URL('../../../.env', import.meta.url));
  if (existsSync(envFile)) loadEnvFile(envFile);
  return parseServerEnv(process.env);
}
