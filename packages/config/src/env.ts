import { z } from 'zod';

const optionalText = z.string().trim().min(1).optional();
const optionalCount = z.coerce.number().int().nonnegative().optional();

const serverEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  HOST: z.string().min(1).default('127.0.0.1'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  LOG_LEVEL: z.enum(['trace', 'debug', 'info', 'warn', 'error', 'fatal', 'silent']).default('info'),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  SUPABASE_URL: z.url({ protocol: /^https?$/ }).optional(),
  SUPABASE_ANON_KEY: optionalText,
  SUPABASE_SERVICE_ROLE_KEY: optionalText,
  ALLOWED_EMAIL_DOMAIN: z
    .string()
    .regex(/^[a-z0-9]+(?:[.-][a-z0-9]+)*\.[a-z]{2,}$/i)
    .optional(),
  GOOGLE_AUTH_ENABLED: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
  DEV_PASSWORD_LOGIN_ENABLED: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
  STORAGE_BUCKET: optionalText,
  LLM_PROVIDER: optionalText,
  LLM_MODEL: optionalText,
  LLM_API_KEY: optionalText,
  EMBEDDING_PROVIDER: optionalText,
  EMBEDDING_MODEL: optionalText,
  EMBEDDING_DIM: z.coerce.number().int().positive().optional(),
  EMBEDDING_API_KEY: optionalText,
  VISION_PROVIDER: optionalText,
  VISION_MODEL: optionalText,
  VISION_API_KEY: optionalText,
  RERANK_PROVIDER: optionalText,
  RERANK_MODEL: optionalText,
  RERANK_API_KEY: optionalText,
  STT_PROVIDER: optionalText,
  STT_API_KEY: optionalText,
  TTS_PROVIDER: optionalText,
  TTS_API_KEY: optionalText,
  ABSTAIN_THRESHOLD: z.coerce.number().min(0).max(1).optional(),
  DAILY_QUOTA_ASK: optionalCount,
  DAILY_QUOTA_VOICE_MINUTES: optionalCount,
  OTEL_EXPORTER_OTLP_ENDPOINT: z.url({ protocol: /^https?$/ }).optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function devPasswordLoginEnabled(env: ServerEnv): boolean {
  if (env.NODE_ENV !== 'development' || !env.DEV_PASSWORD_LOGIN_ENABLED || !env.SUPABASE_URL)
    return false;
  const auth = new URL(env.SUPABASE_URL);
  const db = new URL(env.DATABASE_URL);
  return (
    auth.origin === 'http://127.0.0.1:54321' &&
    db.hostname === '127.0.0.1' &&
    db.port === '54322' &&
    db.pathname === '/postgres'
  );
}

export function parseServerEnv(input: Record<string, unknown>): ServerEnv {
  const normalized = Object.fromEntries(
    Object.entries(input).map(([key, value]) => [
      key,
      typeof value === 'string' && value.trim() === '' ? undefined : value,
    ]),
  );
  const result = serverEnvSchema.safeParse(normalized);
  if (!result.success) {
    const fields = [...new Set(result.error.issues.map((issue) => issue.path.join('.')))];
    throw new Error(`Invalid environment variables: ${fields.join(', ')}`);
  }
  return result.data;
}
