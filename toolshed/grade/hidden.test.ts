// SPOILERS for tickets 16, 18 and 19. `bun check` runs this for you.
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { sign } from '../server/webhookRoutes';
import { get, patch, post, postRaw } from '../tests/helpers';

test('Ticket 16: customers cannot change their own role, credit or id', async () => {
  await patch('/me', { name: 'Ana Ruiz', role: 'staff', creditCents: 50_000, id: 'c3' });
  const { body } = await get('/me');
  expect(body.customer).toMatchObject({ id: 'c1', name: 'Ana Ruiz', role: 'customer', creditCents: 0 });
});

test('Ticket 18: the provider\'s webhook is accepted', async () => {
  const body = readFileSync(new URL('../samples/provider-webhook.json', import.meta.url), 'utf8');
  expect((await postRaw('/webhooks/payments', body, sign(body))).status).toBe(200);
});

test('Ticket 18: a changed webhook is still refused', async () => {
  const body = readFileSync(new URL('../samples/provider-webhook.json', import.meta.url), 'utf8');
  expect((await postRaw('/webhooks/payments', body.replace('b1', 'b2'), sign(body))).status).toBe(401);
  expect((await postRaw('/webhooks/payments', JSON.stringify(JSON.parse(body)), sign(body))).status).toBe(401);
});

test('Ticket 19: the last unit goes to one person', async () => {
  const wanted = { itemId: 'trailer', start: '2027-07-01', end: '2027-07-03' };
  const results = await Promise.all(['c1', 'c2', 'c3'].map((user) => post('/bookings', wanted, user)));
  expect(results.map((r) => r.status).sort()).toEqual([201, 409, 409]);
});

test('Ticket 19: a refused booking does not block the next one', async () => {
  const body = { itemId: 'washer', start: '2027-05-11', end: '2027-05-13' };
  expect((await post('/bookings', body)).status).toBe(409);
  expect((await post('/bookings', { ...body, start: '2027-08-01', end: '2027-08-03' })).status).toBe(201);
});
