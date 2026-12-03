import { pino, type DestinationStream } from 'pino';
import type { ServerEnv } from './env.js';

export type { Logger } from 'pino';

export function createLogger(
  service: string,
  level: ServerEnv['LOG_LEVEL'] = 'info',
  destination?: DestinationStream,
) {
  const options = {
    level,
    base: { service },
    redact: ['authorization', 'cookie', 'password', 'token', 'email', 'text', 'transcript'],
  };
  return destination ? pino(options, destination) : pino(options);
}
