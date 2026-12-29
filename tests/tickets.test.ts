import type { Express } from 'express';
import request from 'supertest';
import { Account, Activity, Payment } from '@api/models';
import { accountListQuery } from '@api/services/accounts';
import { clearDb, makeAccount, makeAgency, makeConsumer, pay, startApp, stopApp } from './helpers';

let app: Express;
beforeAll(async () => {
  app = await startApp();
});
afterAll(stopApp);
beforeEach(clearDb);

const get = (path: string, key: string) => request(app).get(`/api${path}`).set('x-api-key', key);

test('smoke: a payment reduces the balance and appears on the account', async () => {
  const agency = await makeAgency();
  const account = await makeAccount(agency.id);

  expect((await pay(app, agency.key, account._id, 4_000, 'smoke-key-1')).status).toBe(201);

  const { body } = await get(`/accounts/${account._id}`, agency.key);
  expect(body.account.balanceCents).toBe(6_000);
  expect(body.payments).toHaveLength(1);
  expect(body.activity).toHaveLength(1);
});

test('smoke: bad input is rejected', async () => {
  const agency = await makeAgency();
  expect((await get('/accounts', 'wrong-key')).status).toBe(401);
  expect((await get('/accounts/not-an-id', agency.key)).status).toBe(400);
  expect((await get('/accounts?cursor=garbage', agency.key)).status).toBe(400);
});

test('ticket 1: portfolio report returns the agency totals', async () => {
  const agency = await makeAgency();
  await makeAccount(agency.id, { balanceCents: 3_000 });
  await makeAccount(agency.id, { balanceCents: 4_000 });

  const { body } = await get('/reports/portfolio', agency.key);
  expect(body.rows).toEqual([{ status: 'active', accounts: 2, outstandingCents: 7_000, collectedCents: 0 }]);
});

test('ticket 2: portfolio report is right for accounts with several payments', async () => {
  const agency = await makeAgency();
  const account = await makeAccount(agency.id);
  for (const i of [1, 2, 3]) await pay(app, agency.key, account._id, 1_000, `report-key-${i}`);

  const { body } = await get('/reports/portfolio', agency.key);
  expect(body.rows).toEqual([{ status: 'active', accounts: 1, outstandingCents: 7_000, collectedCents: 3_000 }]);
});

test('ticket 3: an agency cannot read another agency\'s consumer', async () => {
  const [a, b] = [await makeAgency(), await makeAgency()];
  const consumer = await makeConsumer(a.id);

  expect((await get(`/consumers/${consumer._id}`, a.key)).status).toBe(200);
  expect((await get(`/consumers/${consumer._id}`, b.key)).status).toBe(404);
});

test('ticket 4: the texting list only includes consented mobile numbers', async () => {
  const agency = await makeAgency();
  await makeConsumer(agency.id, {
    lastName: 'Allowed',
    phones: [{ number: '1', type: 'mobile', consent: true }],
  });
  await makeConsumer(agency.id, {
    lastName: 'Blocked',
    phones: [
      { number: '2', type: 'mobile', consent: false },
      { number: '3', type: 'landline', consent: true },
    ],
  });

  const { body } = await get('/consumers/textable', agency.key);
  expect(body.items.map((c: { lastName: string }) => c.lastName)).toEqual(['Allowed']);
});

test('ticket 5: paging returns every account exactly once', async () => {
  const agency = await makeAgency();
  const created = [];
  for (let i = 0; i < 12; i++) created.push(String((await makeAccount(agency.id))._id));

  const seen: string[] = [];
  let cursor: string | null = null;
  do {
    const res = await get(`/accounts?limit=5${cursor ? `&cursor=${cursor}` : ''}`, agency.key);
    seen.push(...res.body.items.map((a: { _id: string }) => a._id));
    cursor = res.body.nextCursor;
  } while (cursor && seen.length < 50);

  expect(seen.sort()).toEqual(created.sort());
});

test('ticket 6: a rejected payment leaves nothing behind', async () => {
  const agency = await makeAgency();
  const account = await makeAccount(agency.id, { balanceCents: 1_000 });

  expect((await pay(app, agency.key, account._id, 5_000, 'too-much-1')).status).toBe(409);

  expect(await Payment.countDocuments({ accountId: account._id })).toBe(0);
  expect(await Activity.countDocuments({ accountId: account._id })).toBe(0);
  expect((await Account.findById(account._id))!.balanceCents).toBe(1_000);
});

test('ticket 7: simultaneous payments all count toward the balance', async () => {
  const agency = await makeAgency();
  const account = await makeAccount(agency.id);

  const results = await Promise.all(
    Array.from({ length: 5 }, (_, i) => pay(app, agency.key, account._id, 1_000, `parallel-key-${i}`)),
  );

  expect(results.map((r) => r.status)).toEqual([201, 201, 201, 201, 201]);
  expect((await Account.findById(account._id))!.balanceCents).toBe(5_000);
});

test('ticket 8: simultaneous retries of one payment charge once', async () => {
  const agency = await makeAgency();
  const account = await makeAccount(agency.id);

  const results = await Promise.all(
    Array.from({ length: 5 }, () => pay(app, agency.key, account._id, 1_000, 'same-key-1')),
  );

  expect(results.every((r) => r.status === 200 || r.status === 201)).toBe(true);
  expect(await Payment.countDocuments({ accountId: account._id })).toBe(1);
  expect((await Account.findById(account._id))!.balanceCents).toBe(9_000);
});

test('ticket 9: listing accounts by status reads about one page of index entries', async () => {
  const [a, b] = [await makeAgency(), await makeAgency()];
  const consumer = await makeConsumer(a.id);
  await Account.insertMany(
    Array.from({ length: 3_000 }, (_, i) => ({
      agencyId: i % 2 ? a.id : b.id,
      consumerId: consumer._id,
      accountNumber: `BULK-${i}`,
      // About 5% are delinquent, and they have the latest due dates.
      status: i >= 2_850 ? 'delinquent' : 'active',
      originalCents: 1_000,
      balanceCents: 1_000,
      dueDate: new Date(Date.UTC(2027, 0, 1) + i * 60_000),
    })),
  );

  const plan: any = await accountListQuery(String(a.id), { status: 'delinquent', limit: 25 }).explain('executionStats');
  expect(plan.executionStats.nReturned).toBe(26);
  expect(plan.executionStats.totalKeysExamined).toBeLessThanOrEqual(30);
  expect(plan.executionStats.totalDocsExamined).toBeLessThanOrEqual(30);
});
