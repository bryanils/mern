// Starts the database, an API and the web page in order. Ctrl+C stops what it started.
import { spawn, spawnSync } from 'node:child_process';
import { connect } from 'node:net';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const challenge = process.argv.includes('--challenge');
const tsx = `${root}node_modules/tsx/dist/cli.mjs`;
const children = [];
let stopping = false;

const isOpen = (port) =>
  new Promise((resolve) => {
    const socket = connect(port, 'localhost');
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('error', () => resolve(false));
  });

function stop(code) {
  if (stopping) return;
  stopping = true;
  for (const child of children) {
    if (child.exitCode !== null) continue;
    if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
    else child.kill('SIGTERM');
  }
  process.exit(code);
}

async function start(name, args, readyText, options = {}) {
  console.log(`Starting ${name}...`);
  const child = spawn(process.execPath, args, {
    cwd: options.cwd ?? root,
    env: { ...process.env, ...options.env },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  children.push(child);
  child.on('exit', () => {
    if (stopping) return;
    console.error(`\n${name} stopped. Its error is above.`);
    stop(1);
  });
  await new Promise((resolve) => {
    let output = '';
    child.stdout.on('data', (chunk) => {
      process.stdout.write(chunk);
      output += chunk;
      if (output.includes(readyText)) resolve();
    });
  });
}

process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));

if (await isOpen(4000)) {
  console.error('Port 4000 is in use. Stop the other API (Ctrl+C in its terminal), then try again.');
  process.exit(1);
}

if (await isOpen(27018)) console.log('Database already running. Using it.');
else await start('database', [tsx, 'apps/api/scripts/dev-db.ts'], 'MongoDB ready');

const db = challenge ? 'fiber_challenge' : 'fiber';
await start('API', [tsx, 'watch', `${challenge ? 'challenge' : 'apps'}/api/src/server.ts`], 'API on', {
  env: { MONGO_URI: `mongodb://127.0.0.1:27018/${db}?replicaSet=rs0`, LOG_LEVEL: process.env.LOG_LEVEL ?? 'warn' },
});

if (await isOpen(4001)) console.log('Web page already running. Using it.');
else await start('web page', [`${root}node_modules/next/dist/bin/next`, 'dev', '-p', '4001'], 'Ready', { cwd: `${root}apps/web` });

console.log(`\nREADY (${challenge ? 'broken challenge API' : 'working API'}): open http://localhost:4001\n`);
