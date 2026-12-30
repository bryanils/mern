// `bun dev` starts everything. Ctrl+C stops it.
import { spawn, spawnSync } from 'node:child_process';
import { connect } from 'node:net';
import { fileURLToPath } from 'node:url';
import ports from '../ports.json' with { type: 'json' };

const root = fileURLToPath(new URL('..', import.meta.url));
// `bun dev --working` runs the fixed version of the Mongo app instead of the broken one.
const working = process.argv.includes('--working');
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
  await new Promise((resolve) => {
    let output = '';
    let ready = false;
    child.stdout.on('data', (chunk) => {
      output += chunk;
      if (!ready && output.includes(readyText)) {
        ready = true;
        resolve();
      }
      // Startup text is full of background ports, so only the APIs' logs are shown.
      if (ready && options.showLogs && !String(chunk).includes(readyText)) process.stdout.write(chunk);
    });
    child.on('exit', () => {
      if (stopping) return;
      if (!options.showLogs || !ready) process.stdout.write(output);
      console.error(`\n${name} stopped. Its output is above.`);
      stop(1);
    });
  });
}

process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));

for (const port of Object.values(ports)) {
  if (await isOpen(port)) {
    console.error(`Port ${port} is in use, so something is already running. Press Ctrl+C in its terminal, then try again.`);
    process.exit(1);
  }
}

const vite = `${root}node_modules/vite/bin/vite.js`;
const page = `http://localhost:${ports.page}`;
const db = working ? 'fiber' : 'fiber_challenge';

await start('database', [tsx, 'apps/api/scripts/dev-db.ts'], 'MongoDB ready');
await start('API', [tsx, 'watch', `${working ? 'apps' : 'challenge'}/api/src/server.ts`], 'API on', {
  showLogs: true,
  env: { MONGO_URI: `mongodb://127.0.0.1:${ports.database}/${db}?replicaSet=rs0`, LOG_LEVEL: process.env.LOG_LEVEL ?? 'warn' },
});
await start('Toolshed API', [tsx, 'watch', 'server/index.ts'], 'API on', { cwd: `${root}toolshed`, showLogs: true });
await start('Toolshed page', [vite], 'ready in', { cwd: `${root}toolshed` });
await start('web page', [`${root}node_modules/next/dist/bin/next`, 'dev', '-p', String(ports.page)], 'Ready', { cwd: `${root}apps/web` });

console.log(`
READY: open ${page}
  Collections app (tickets 1 to 9):   ${page}${working ? "   (fixed version)" : ""}
  Rental shop (tickets 10 to 19):     ${page}/toolshed
`);
