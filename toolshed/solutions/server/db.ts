import type { Booking, Customer } from './types';

const roundTrip = () => new Promise((resolve) => setTimeout(resolve, 3));

// Stands in for a database: every call is async, and you always get a copy of the row.
export class Table<T extends { id: string }> {
  private rows = new Map<string, T>();

  async get(id: string): Promise<T | null> {
    await roundTrip();
    const row = this.rows.get(id);
    return row ? structuredClone(row) : null;
  }

  async find(matches: (row: T) => boolean): Promise<T[]> {
    await roundTrip();
    return [...this.rows.values()].filter(matches).map((row) => structuredClone(row));
  }

  async insert(row: T): Promise<T> {
    await roundTrip();
    this.rows.set(row.id, structuredClone(row));
    return structuredClone(row);
  }

  async update(id: string, changes: Partial<T>): Promise<T | null> {
    await roundTrip();
    const row = this.rows.get(id);
    if (!row) return null;
    Object.assign(row, structuredClone(changes));
    return structuredClone(row);
  }

  /** For seeding and tests. */
  load(rows: T[]) {
    this.rows = new Map(rows.map((row) => [row.id, structuredClone(row)]));
  }
}

export const bookings = new Table<Booking>();
export const customers = new Table<Customer>();
