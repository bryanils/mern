import { randomUUID } from 'node:crypto';
import { cache } from '../cache';
import { getItem } from '../catalog';
import { bookings } from '../db';
import { HttpError } from '../errors';
import type { Customer } from '../types';
import { unitsFree } from './availability';
import { daysBetween } from './dates';
import { quote } from './pricing';

const DEFAULT_LATE_FEE_CENTS = 2_500;

export interface BookingInput {
  itemId: string;
  start: string;
  end: string;
  quantity: number;
}

// One queue per item, so checking and saving finish before the next booking starts.
const queues = new Map<string, Promise<unknown>>();

function inTurn<T>(itemId: string, work: () => Promise<T>): Promise<T> {
  const result = (queues.get(itemId) ?? Promise.resolve()).then(work);
  // Keep the queue moving when a booking is refused.
  queues.set(itemId, result.catch(() => {}));
  return result;
}

export function createBooking(customer: Customer, input: BookingInput) {
  return inTurn(input.itemId, () => checkAndBook(customer, input));
}

async function checkAndBook(customer: Customer, { itemId, start, end, quantity }: BookingInput) {
  const item = getItem(itemId);
  if (!item) throw new HttpError(404, 'Item not found');

  const free = await unitsFree(item, start, end);
  if (free < quantity) throw new HttpError(409, 'Not enough units free for those dates');

  const { totalCents } = quote(item, start, end, quantity);
  const booking = await bookings.insert({
    id: randomUUID(),
    itemId,
    customerId: customer.id,
    start,
    end,
    quantity,
    totalCents,
    status: 'active',
    paid: false,
    lateFeeCents: 0,
  });
  cache.deletePrefix(`availability:${itemId}:`);
  return booking;
}

async function getActiveBooking(customer: Customer, bookingId: string) {
  const booking = await bookings.get(bookingId);
  if (!booking || (customer.role !== 'staff' && booking.customerId !== customer.id)) {
    throw new HttpError(404, 'Booking not found');
  }
  if (booking.status !== 'active') throw new HttpError(409, `Booking is already ${booking.status}`);
  return booking;
}

export async function cancelBooking(customer: Customer, bookingId: string) {
  const booking = await getActiveBooking(customer, bookingId);
  const cancelled = await bookings.update(booking.id, { status: 'cancelled' });
  cache.deletePrefix(`availability:${booking.itemId}:`);
  return cancelled;
}

export async function returnBooking(customer: Customer, bookingId: string, returnedOn: string) {
  const booking = await getActiveBooking(customer, bookingId);
  const item = getItem(booking.itemId)!;

  const daysLate = Math.max(0, daysBetween(booking.end, returnedOn));
  const feePerDay = item.lateFeeCents ?? DEFAULT_LATE_FEE_CENTS;
  const returned = await bookings.update(booking.id, {
    status: 'returned',
    lateFeeCents: daysLate * feePerDay * booking.quantity,
  });
  cache.deletePrefix(`availability:${booking.itemId}:`);
  return returned;
}
