import type { Express } from 'express';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import mongoose, { type Types } from 'mongoose';
import request from 'supertest';
import { createApp } from '@api/app';
import { connectDb } from '@api/db';
import { hashApiKey } from '@api/middleware/auth';
import { Account, Agency, Consumer } from '@api/models';

let replSet: MongoMemoryReplSet;

export async function startApp(): Promise<Express> {
  replSet = await MongoMemoryReplSet.create({ replSet: { count: 1, storageEngine: 'wiredTiger' } });
  await connectDb(replSet.getUri('test'));
  return createApp();
}

export async function stopApp() {
  await mongoose.disconnect();
  await replSet?.stop();
}

export async function clearDb() {
  await Promise.all(Object.values(mongoose.connection.collections).map((c) => c.deleteMany({})));
}

let n = 0;

export async function makeAgency() {
  const key = `test-key-${++n}`;
  const agency = await Agency.create({ name: `Agency ${n}`, apiKeyHash: hashApiKey(key) });
  return { id: agency._id, key };
}

export const makeConsumer = (agencyId: Types.ObjectId, extra = {}) =>
  Consumer.create({ agencyId, firstName: 'Test', lastName: 'Person', ...extra });

export async function makeAccount(agencyId: Types.ObjectId, extra = {}) {
  const consumer = await makeConsumer(agencyId);
  return Account.create({
    agencyId,
    consumerId: consumer._id,
    accountNumber: `T-${++n}`,
    status: 'active',
    originalCents: 10_000,
    balanceCents: 10_000,
    dueDate: new Date('2027-01-15'),
    ...extra,
  });
}

export const pay = (app: Express, key: string, accountId: unknown, amountCents: number, idempotencyKey: string) =>
  request(app)
    .post(`/api/accounts/${accountId}/payments`)
    .set('x-api-key', key)
    .set('idempotency-key', idempotencyKey)
    .send({ amountCents });
