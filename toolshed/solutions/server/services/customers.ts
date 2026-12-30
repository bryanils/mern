import { customers } from '../db';
import type { Customer } from '../types';

/** Customers can edit their own name, email and phone. */
export async function updateProfile(customer: Customer, body: Record<string, unknown>) {
  const changes: Partial<Customer> = {};
  for (const field of ['name', 'email', 'phone'] as const) {
    const value = body[field];
    if (typeof value === 'string') changes[field] = value;
  }
  return customers.update(customer.id, changes);
}
