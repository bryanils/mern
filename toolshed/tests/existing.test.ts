// These pass before you change anything. If one starts failing, your fix broke something.
import { expect, test } from 'vitest';
import { sign } from '../server/webhookRoutes';
import { get, patch, post, postRaw } from './helpers';

test('Existing: search finds tools by name', async () => {
  const { body } = await get('/items?search=saw');
  expect(body.items.map((i: { id: string }) => i.id)).toEqual(['saw']);
});

test('Existing: a booking takes one unit', async () => {
  const dates = { start: '2027-06-01', end: '2027-06-03' };
  const { status, body } = await post('/bookings', { itemId: 'saw', ...dates });
  expect(status).toBe(201);
  expect(body.booking.totalCents).toBe(11_000);
  expect((await get('/items/saw/availability?start=2027-06-01&end=2027-06-03')).body.free).toBe(1);
});

test('Existing: a tool can be picked up on the day it comes back', async () => {
  const res = await post('/bookings', { itemId: 'washer', start: '2027-05-14', end: '2027-05-16' });
  expect(res.status).toBe(201);
});

test('Existing: a full tool cannot be booked', async () => {
  const res = await post('/bookings', { itemId: 'washer', start: '2027-05-11', end: '2027-05-13' });
  expect(res.status).toBe(409);
});

test('Existing: a week or more gets 10% off', async () => {
  const { body } = await get('/items/tiller/quote?start=2027-06-01&end=2027-06-08');
  expect(body).toEqual({ days: 7, dailyCents: 4_500, totalCents: 31_500 });
});

test('Existing: late returns are charged per day', async () => {
  const { body } = await post('/bookings/b3/return', { returnedOn: '2027-02-07' }, 's1');
  expect(body.booking).toMatchObject({ status: 'returned', lateFeeCents: 8_000 });
});

test('Existing: a tool with no late fee set uses the shop default', async () => {
  const { body } = await post('/bookings/b4/return', { returnedOn: '2027-02-08' }, 's1');
  expect(body.booking.lateFeeCents).toBe(5_000);
});

test('Existing: you cannot cancel someone else\'s booking', async () => {
  expect((await post('/bookings/b3/cancel', {}, 'c1')).status).toBe(404);
});

test('Existing: customers can edit their profile', async () => {
  const { body } = await patch('/me', { name: 'Ana Ruiz', phone: '555-0199' });
  expect(body.customer).toMatchObject({ name: 'Ana Ruiz', phone: '555-0199', email: 'ana@example.com' });
});

test('Existing: a signed webhook marks the booking paid', async () => {
  const body = JSON.stringify({ event: 'payment.succeeded', bookingId: 'b1', amount: 160 });
  expect((await postRaw('/webhooks/payments', body, sign(body))).status).toBe(200);
  expect((await get('/bookings')).body.bookings[0].paid).toBe(true);
});

test('Existing: a webhook with a bad signature is refused', async () => {
  const body = JSON.stringify({ event: 'payment.succeeded', bookingId: 'b1', amount: 160 });
  expect((await postRaw('/webhooks/payments', body, sign('something else'))).status).toBe(401);
});
