import mongoose from 'mongoose';
import { createApp } from './app';
import { connectDb } from './db';

const uri = process.env.MONGO_URI ?? 'mongodb://127.0.0.1:27018/fiber?replicaSet=rs0';
const port = Number(process.env.PORT ?? 4000);

async function main() {
  await connectDb(uri);
  const server = createApp().listen(port, () => console.log(`API on http://localhost:${port}`));

  const shutdown = () => {
    server.close(() => {
      void mongoose.disconnect().then(() => process.exit(0));
    });
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

main().catch((err) => {
  console.error('Startup failed', err);
  process.exit(1);
});
