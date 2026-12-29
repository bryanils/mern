import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// The same tests run against the reference app or the broken challenge copy.
const target = process.env.TARGET === 'challenge' ? 'challenge/api' : 'apps/api';

export default defineConfig({
  resolve: { alias: { '@api': fileURLToPath(new URL(`./${target}/src`, import.meta.url)) } },
  test: {
    globals: true,
    include: ['tests/**/*.test.ts'],
    env: { LOG_LEVEL: 'silent' },
    testTimeout: 60_000,
    hookTimeout: 120_000,
  },
});
