import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

describe('server-only package boundary', () => {
  it.each(['env', 'server', 'logger', 'database'])(
    'rejects browser resolution of config/%s',
    (module) => {
      const result = spawnSync(
        process.execPath,
        [
          '--conditions=browser',
          '--conditions=development',
          '--import',
          'tsx',
          '--input-type=module',
          '--eval',
          `await import('@recap/config/${module}');`,
        ],
        { cwd: new URL('../../../apps/api/', import.meta.url), encoding: 'utf8', timeout: 10_000 },
      );
      expect(result.status).not.toBe(0);
      expect(result.stderr).toContain('ERR_PACKAGE_PATH_NOT_EXPORTED');
    },
  );
});
