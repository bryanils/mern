import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import ports from '../ports.json';

const { page, ...background } = ports;

test('check: ports are written only in ports.json', () => {
  const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard'], { encoding: 'utf8' })
    .split('\n')
    .filter((file) => /\.(ts|tsx|mjs|json|md)$/.test(file) && file !== 'ports.json' && existsSync(file));
  const port = new RegExp(`\\b(${Object.values(background).join('|')})\\b|localhost:(?!${page}\\b)\\d+`);
  expect(files.filter((file) => port.test(readFileSync(file, 'utf8')))).toEqual([]);
});

test('check: the page you open is on 4000', () => {
  expect(page).toBe(4000);
  expect(JSON.parse(readFileSync('.claude/launch.json', 'utf8')).configurations[0].port).toBe(page);
});
