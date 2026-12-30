import { cache } from '../cache';
import { bookings } from '../db';
import type { Item } from '../types';

/** Units of an item nobody has booked for any part of this period. */
export async function unitsFree(item: Item, start: string, end: string) {
  const clashes = await bookings.find(
    (b) =>
      b.itemId === item.id &&
      b.status === 'active' &&
      ((start >= b.start && start < b.end) || (end > b.start && end <= b.end)),
  );
  return item.stock - clashes.reduce((sum, b) => sum + b.quantity, 0);
}

/** For the item page, which gets far more traffic than booking does. */
export function cachedUnitsFree(item: Item, start: string, end: string) {
  return cache.remember(`availability:${item.id}:${start}:${end}`, () => unitsFree(item, start, end));
}
