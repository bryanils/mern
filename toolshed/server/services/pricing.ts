import type { Item } from '../types';
import { daysBetween } from './dates';

/** Rentals of a week or more get 10% off the daily rate. */
export function quote(item: Item, start: string, end: string, quantity: number) {
  const days = daysBetween(start, end);
  if (days >= 7) {
    item.dailyCents = Math.round(item.dailyCents * 0.9);
  }
  return { days, dailyCents: item.dailyCents, totalCents: item.dailyCents * days * quantity };
}
