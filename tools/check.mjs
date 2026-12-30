// `bun check` shows which tickets are fixed. `bun check 3` checks one and says why it fails.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const only = process.argv[2] ? Number(process.argv[2]) : null;
if (only !== null && !(Number.isInteger(only) && only >= 1 && only <= 19)) {
  console.error('Give a ticket number from 1 to 19, for example: bun check 3');
  process.exit(1);
}

const dir = mkdtempSync(join(tmpdir(), 'check-'));
function run(cwd, args) {
  const report = join(dir, 'report.json');
  const { stdout, stderr } = spawnSync(
    process.execPath,
    [join(root, 'node_modules/vitest/vitest.mjs'), 'run', ...args, '--reporter=json', `--outputFile=${report}`],
    { cwd, encoding: 'utf8', env: { ...process.env, TARGET: 'challenge' } },
  );
  try {
    const { testResults } = JSON.parse(readFileSync(report, 'utf8'));
    const broken = testResults.find((file) => file.status === 'failed' && file.assertionResults.length === 0);
    if (broken) throw new Error(broken.message);
    return testResults.flatMap((file) =>
      file.assertionResults.map((test) => ({ ...test, hidden: file.name.includes('hidden') })),
    );
  } catch (err) {
    console.error(`The tests could not run.\n${err.message}\n${stdout}${stderr}`);
    process.exit(1);
  } finally {
    rmSync(report, { force: true });
  }
}

const tests = [];
if (only === null || only <= 9) tests.push(...run(root, []));
if (only === null || only >= 10) tests.push(...run(join(root, 'toolshed'), ['tests/existing', 'tests/tickets', 'tests/ItemSearch', 'grade']));
rmSync(dir, { recursive: true, force: true });

const color = (code, text) => `\x1b[${code}m${text}\x1b[0m`;
let fixed = 0;
console.log('');
for (let ticket = only ?? 1; ticket <= (only ?? 19); ticket++) {
  const mine = tests.filter((test) => Number(/^ticket (\d+):/i.exec(test.title)?.[1]) === ticket);
  const failed = mine.filter((test) => test.status !== 'passed');
  const ok = mine.length > 0 && failed.length === 0;
  if (ok) fixed++;
  console.log(ok ? color(32, `  FIXED   ${ticket}`) : color(31, `  BROKEN  ${ticket}`));
  if (only !== null && !ok)
    console.log(failed[0]?.hidden ? '          A hidden check failed. Reproduce it from the ticket.' : `          ${failed[0]?.failureMessages[0]?.split('\n    at ')[0]}`);
}
if (only === null) console.log(`\n  ${fixed} of 19 fixed`);

const other = tests.filter((test) => !/^ticket \d+:/i.test(test.title) && test.status !== 'passed');
if (other.length) console.log(color(31, `\n  Something that used to work is now broken: ${other[0].title}`));
console.log('');
