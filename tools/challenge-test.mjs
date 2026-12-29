// Usage: bun run challenge:test          runs everything
//        bun run challenge:test 3     runs ticket 3 only
import { spawnSync } from 'node:child_process';

const ticket = process.argv[2];
if (ticket && !/^\d+$/.test(ticket)) {
  console.error('Give a ticket number, for example: bun run challenge:test 3');
  process.exit(1);
}
const args = ['node_modules/vitest/vitest.mjs', 'run', '--reporter=verbose'];
if (ticket) args.push('-t', `ticket ${ticket}:`);

const { status } = spawnSync(process.execPath, args, {
  stdio: 'inherit',
  env: { ...process.env, TARGET: 'challenge' },
});
process.exit(status ?? 1);
