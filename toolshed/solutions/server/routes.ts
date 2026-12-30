import { Router, type NextFunction, type Request, type Response } from 'express';
import { allItems, getItem } from './catalog';
import { bookings, customers } from './db';
import { HttpError } from './errors';
import { cachedUnitsFree } from './services/availability';
import { cancelBooking, createBooking, returnBooking } from './services/bookings';
import { updateProfile } from './services/customers';
import { quote } from './services/pricing';
import { sendOverdueReminders } from './services/reminders';
import type { Customer } from './types';

declare global {
  namespace Express {
    interface Request {
      customer: Customer;
    }
  }
}

// Stands in for a real login. Not one of the tickets.
async function requireUser(req: Request, _res: Response, next: NextFunction) {
  const customer = await customers.get(req.header('x-user-id') ?? '');
  if (!customer) throw new HttpError(401, 'Please log in');
  req.customer = customer;
  next();
}

function requireStaff(req: Request, _res: Response, next: NextFunction) {
  if (req.customer.role !== 'staff') throw new HttpError(403, 'Staff only');
  next();
}

const isDay = (value: unknown): value is string =>
  typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));

function readPeriod(source: Record<string, unknown>) {
  const { start, end } = source;
  if (!isDay(start) || !isDay(end) || start >= end) throw new HttpError(400, 'Invalid dates');
  return { start, end };
}

function readQuantity(value: unknown) {
  const quantity = value === undefined ? 1 : Number(value);
  if (!Number.isInteger(quantity) || quantity < 1) throw new HttpError(400, 'Invalid quantity');
  return quantity;
}

function readItem(id: unknown) {
  const item = getItem(String(id));
  if (!item) throw new HttpError(404, 'Item not found');
  return item;
}

export const routes = Router();

routes.get('/items', async (req, res) => {
  const search = String(req.query.search ?? '').trim().toLowerCase();
  const items = allItems().filter((item) => item.name.toLowerCase().includes(search));
  // Like the real search service, this takes longer the more it finds.
  if (search) await new Promise((resolve) => setTimeout(resolve, items.length * 150));
  res.json({ items });
});

routes.get('/items/:id/availability', async (req, res) => {
  const { start, end } = readPeriod(req.query);
  res.json({ free: await cachedUnitsFree(readItem(req.params.id), start, end) });
});

routes.get('/items/:id/quote', (req, res) => {
  const { start, end } = readPeriod(req.query);
  res.json(quote(readItem(req.params.id), start, end, readQuantity(req.query.quantity)));
});

routes.use(requireUser);

routes.get('/me', (req, res) => {
  res.json({ customer: req.customer });
});

routes.patch('/me', async (req, res) => {
  res.json({ customer: await updateProfile(req.customer, req.body ?? {}) });
});

routes.get('/bookings', async (req, res) => {
  res.json({ bookings: await bookings.find((b) => b.customerId === req.customer.id) });
});

routes.post('/bookings', async (req, res) => {
  const body = req.body ?? {};
  const { start, end } = readPeriod(body);
  const quantity = readQuantity(body.quantity);
  const booking = await createBooking(req.customer, { itemId: String(body.itemId), start, end, quantity });
  res.status(201).json({ booking });
});

routes.post('/bookings/:id/cancel', async (req, res) => {
  res.json({ booking: await cancelBooking(req.customer, req.params.id) });
});

routes.post('/bookings/:id/return', requireStaff, async (req, res) => {
  const returnedOn = req.body?.returnedOn;
  if (!isDay(returnedOn)) throw new HttpError(400, 'Invalid date');
  res.json({ booking: await returnBooking(req.customer, String(req.params.id), returnedOn) });
});

routes.post('/jobs/overdue-reminders', requireStaff, async (req, res) => {
  const today = req.body?.today;
  if (!isDay(today)) throw new HttpError(400, 'Invalid date');
  res.json(await sendOverdueReminders(today));
});
