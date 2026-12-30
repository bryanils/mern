import type { Booking, Item } from '../server/types';

// You are always logged in as Ana.
const headers = { 'content-type': 'application/json', 'x-user-id': 'c1' };

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, { ...init, headers });
  const body = await res.json();
  if (!res.ok) throw new Error(body.error);
  return body;
}

export const searchItems = async (search: string) =>
  (await request<{ items: Item[] }>(`/items?search=${encodeURIComponent(search)}`)).items;

export const getAvailability = async (itemId: string, start: string, end: string) =>
  (await request<{ free: number }>(`/items/${itemId}/availability?start=${start}&end=${end}`)).free;

export const getBookings = async () => (await request<{ bookings: Booking[] }>('/bookings')).bookings;

export const createBooking = (itemId: string, start: string, end: string) =>
  request<{ booking: Booking }>('/bookings', { method: 'POST', body: JSON.stringify({ itemId, start, end }) });

export const cancelBooking = (id: string) =>
  request<{ booking: Booking }>(`/bookings/${id}/cancel`, { method: 'POST' });
