import { cache } from './cache';
import { loadCatalog } from './catalog';
import { bookings, customers } from './db';
import { outbox } from './mailer';
import type { Booking } from './types';

const booking = (id: string, customerId: string, itemId: string, start: string, end: string): Booking => ({
  id,
  customerId,
  itemId,
  start,
  end,
  quantity: 1,
  totalCents: 10_000,
  status: 'active',
  paid: false,
  lateFeeCents: 0,
});

export function resetData() {
  cache.clear();
  outbox.length = 0;
  loadCatalog([
    { id: 'washer', name: 'Pressure washer', dailyCents: 4_000, stock: 1 },
    { id: 'saw', name: 'Tile saw', dailyCents: 5_500, stock: 2, lateFeeCents: 4_000 },
    { id: 'sander', name: 'Floor sander', dailyCents: 6_000, stock: 3 },
    { id: 'ladder', name: 'Extension ladder', dailyCents: 1_500, stock: 4, lateFeeCents: 0 },
    { id: 'trailer', name: 'Utility trailer', dailyCents: 7_500, stock: 1 },
    { id: 'tiller', name: 'Garden tiller', dailyCents: 5_000, stock: 2 },
  ]);
  customers.load([
    { id: 'c1', name: 'Ana Ortiz', email: 'ana@example.com', phone: '555-0101', role: 'customer', creditCents: 0 },
    { id: 'c2', name: 'Ben Cole', email: 'ben.example.com', phone: '555-0102', role: 'customer', creditCents: 0 },
    { id: 'c3', name: 'Cam Diaz', email: 'cam@example.com', phone: '555-0103', role: 'customer', creditCents: 1_000 },
    { id: 's1', name: 'Sky Reed', email: 'sky@example.com', phone: '555-0100', role: 'staff', creditCents: 0 },
  ]);
  bookings.load([
    booking('b1', 'c1', 'washer', '2027-05-10', '2027-05-14'),
    booking('b2', 'c1', 'ladder', '2027-02-01', '2027-02-04'),
    booking('b3', 'c2', 'saw', '2027-02-01', '2027-02-05'),
    booking('b4', 'c3', 'sander', '2027-02-02', '2027-02-06'),
  ]);
}
