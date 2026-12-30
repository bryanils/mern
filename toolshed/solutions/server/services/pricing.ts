import type { Item } from '../types';
import { daysBetween } from './dates';

/** Rentals of a week or more get 10% off the daily rate. */
export function quote(item: Item, start: string, end: string, quantity: number) {
  const days = daysBetween(start, end);
  const dailyCents = days >= 7 ? Math.round(item.dailyCents * 0.9) : item.dailyCents;
  return { days, dailyCents, totalCents: dailyCents * days * quantity };
}
