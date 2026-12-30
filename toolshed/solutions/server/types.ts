// Money is in cents. Days are 'YYYY-MM-DD' strings.
export interface Item {
  id: string;
  name: string;
  dailyCents: number;
  stock: number;
  /** Charged per day late. Leave it out to use the shop default. 0 means late returns are free. */
  lateFeeCents?: number;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'staff';
  creditCents: number;
}

export interface Booking {
  id: string;
  itemId: string;
  customerId: string;
  /** First day of the rental. */
  start: string;
  /** Day it comes back. The next customer can pick it up on this day. */
  end: string;
  quantity: number;
  totalCents: number;
  status: 'active' | 'cancelled' | 'returned';
  paid: boolean;
  lateFeeCents: number;
}
