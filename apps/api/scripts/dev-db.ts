import { connect } from 'node:net';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import ports from '../../../ports.json';
import { connectDb } from '../src/db';
import { DEMO_KEYS, seed } from './seed';

// A real mongod running as a one-node replica set, which transactions require.
// Data lives only as long as this process, so a restart gives you a clean database.
const PORT = ports.database;

const portInUse = () =>
  new Promise<boolean>((resolve) => {
    const socket = connect(PORT, '127.0.0.1');
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('error', () => resolve(false));
  });

async function main() {
  if (await portInUse()) {
    console.error(`Port ${PORT} is in use. The database is probably already running in another terminal.`);
    process.exit(1);
  }
  const replSet = await MongoMemoryReplSet.create({
    replSet: { name: 'rs0', count: 1, storageEngine: 'wiredTiger' },
    instanceOpts: [{ port: PORT }],
  });
  // If another process takes the port first, mongodb-memory-server silently picks a different one.
  if (!replSet.getUri().includes(`:${PORT}`)) {
    await replSet.stop();
    throw new Error(`Could not get port ${PORT}. Stop the other database and try again.`);
  }

  for (const name of ['fiber', 'fiber_challenge']) {
    await connectDb(replSet.getUri(name));
    await seed();
    // The challenge API must build its own indexes, so remove the ones created here.
    if (name === 'fiber_challenge') {
      await Promise.all(Object.values(mongoose.connection.collections).map((c) => c.dropIndexes()));
    }
    await mongoose.disconnect();
  }

  console.log(`MongoDB ready: mongodb://127.0.0.1:${PORT}/fiber?replicaSet=rs0`);
  console.log('API keys:', DEMO_KEYS);
  console.log('Press Ctrl+C to stop.');

  const stop = () => void replSet.stop().then(() => process.exit(0));
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
