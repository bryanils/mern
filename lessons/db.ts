// Setup for lessons/mongo.ts. You don't need to read this.
import { MongoClient, type Document, type FindCursor } from 'mongodb';
import ports from '../ports.json';

const client = new MongoClient(`mongodb://127.0.0.1:${ports.database}/?replicaSet=rs0`, { serverSelectionTimeoutMS: 3_000 });
try {
  await client.connect();
} catch {
  console.error('The database is not running. Start it in another terminal with: bun dev');
  process.exit(1);
}
const fiber = client.db('fiber');

export const db = {
  accounts: fiber.collection('accounts'),
  consumers: fiber.collection('consumers'),
  payments: fiber.collection('payments'),
};

export async function show(query: FindCursor<Document> | Promise<unknown>) {
  const result = 'toArray' in query ? await query.toArray() : await query;
  if (Array.isArray(result)) {
    console.log(result.slice(0, 5));
    console.log(`Found ${result.length}${result.length > 5 ? ' (showing the first 5)' : ''}\n`);
  } else console.log(result, '\n');
}

export const done = () => client.close();
