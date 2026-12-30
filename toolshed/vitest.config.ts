import { defineConfig } from 'vitest/config';

// The shop is in Denver, and so is its server.
process.env.TZ = 'America/Denver';

export default defineConfig({
  test: { env: { TZ: 'America/Denver' }, testTimeout: 10_000 },
});
