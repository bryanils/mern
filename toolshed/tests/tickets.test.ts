// These fail until you fix the bugs. Tickets 16, 18 and 19 have no test: write your own.
import { expect, test } from 'vitest';
import { outbox } from '../server/mailer';
import { get, post } from './helpers';

test('Ticket 10: free late returns are free', async () => {
  const { body } = await post('/bookings/b2/return', { returnedOn: '2027-02-06' }, 's1');
  expect(body.booking.lateFeeCents).toBe(0);
});

test('Ticket 11: the price does not drift', async () => {
  const longQuote = '/items/washer/quote?start=2027-06-01&end=2027-06-11';
  const first = (await get(longQuote)).body;
  const second = (await get(longQuote)).body;
  expect(second).toEqual(first);
  const washer = (await get('/items?search=washer')).body.items[0];
  expect(washer.dailyCents).toBe(4_000);
});

test('Ticket 12: the only washer cannot be booked twice', async () => {
  const res = await post('/bookings', { itemId: 'washer', start: '2027-05-08', end: '2027-05-20' });
  expect(res.status).toBe(409);
});

test('Ticket 13: cancelling frees the tool on the item page', async () => {
  const page = '/items/washer/availability?start=2027-05-10&end=2027-05-14';
  expect((await get(page)).body.free).toBe(0);
  await post('/bookings/b1/cancel');
  expect((await get(page)).body.free).toBe(1);
});

test('Ticket 14: March rentals are charged for every day', async () => {
  const { body } = await get('/items/sander/quote?start=2027-03-12&end=2027-03-15');
  expect(body).toMatchObject({ days: 3, totalCents: 18_000 });
});

test('Ticket 15: one bad address does not stop the other reminders', async () => {
  const { status, body } = await post('/jobs/overdue-reminders', { today: '2027-02-10' }, 's1');
  expect(status).toBe(200);
  expect(body).toEqual({ overdue: 3, sent: 2, failed: 1 });
  expect(outbox.map((mail) => mail.to).sort()).toEqual(['ana@example.com', 'cam@example.com']);
});
