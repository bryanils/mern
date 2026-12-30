import { customers } from '../db';
import type { Customer } from '../types';

/** Customers can edit their own name, email and phone. */
export async function updateProfile(customer: Customer, changes: Partial<Customer>) {
  return customers.update(customer.id, changes);
}
