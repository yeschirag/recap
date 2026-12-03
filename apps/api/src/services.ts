import { createClient } from '@supabase/supabase-js';
import { createRepository } from '@recap/db';
import type { ServerEnv } from '@recap/config/env';
import { devPasswordLoginEnabled } from '@recap/config/env';
import type { ApiServices } from './routes.js';

export function createServices(env: ServerEnv): ApiServices | undefined {
  if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY || !env.ALLOWED_EMAIL_DOMAIN) return undefined;
  const client = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  return {
    repository: createRepository(env.DATABASE_URL),
    config: {
      devPasswordLoginEnabled: devPasswordLoginEnabled(env),
      googleEnabled: env.GOOGLE_AUTH_ENABLED,
      supabaseUrl: env.SUPABASE_URL,
      supabaseKey: env.SUPABASE_ANON_KEY,
      allowedEmailDomain: env.ALLOWED_EMAIL_DOMAIN,
    },
    async verifyToken(token) {
      const { data, error } = await client.auth.getUser(token);
      if (error || !data.user?.email) return null;
      return {
        id: data.user.id,
        email: data.user.email,
        emailConfirmed: Boolean(data.user.email_confirmed_at),
      };
    },
  };
}
