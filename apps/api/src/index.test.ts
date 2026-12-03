import { spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { expect, it } from 'vitest';

it('exits without announcing readiness when the API port is already in use', async () => {
  const occupied = createServer();
  await new Promise<void>((resolve) => occupied.listen(0, '127.0.0.1', resolve));
  try {
    const address = occupied.address();
    if (!address || typeof address === 'string') throw new Error('Expected a TCP port');
    const result = spawnSync(
      process.execPath,
      ['--conditions=development', '--import', 'tsx', 'src/index.ts'],
      {
        cwd: new URL('../', import.meta.url),
        env: {
          NODE_ENV: 'test',
          HOST: '127.0.0.1',
          PORT: String(address.port),
          DATABASE_URL: 'postgresql://recap@127.0.0.1:54329/recap',
        },
        encoding: 'utf8',
        timeout: 10_000,
      },
    );
    expect(result.status).toBe(1);
    expect(result.stdout).toContain('API could not start');
    expect(result.stdout).not.toContain('API listening');
  } finally {
    await new Promise<void>((resolve, reject) =>
      occupied.close((error) => (error ? reject(error) : resolve())),
    );
  }
});
