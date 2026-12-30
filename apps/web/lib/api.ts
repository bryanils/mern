import 'server-only';
import ports from '../../../ports.json';

const API_URL = process.env.API_URL ?? `http://127.0.0.1:${ports.collectionsApi}`;
const API_KEY = process.env.API_KEY ?? 'demo-acme-key';

export interface Account {
  _id: string;
  accountNumber: string;
  status: 'active' | 'delinquent' | 'settled';
  originalCents: number;
  balanceCents: number;
  dueDate: string;
  consumerId: { _id: string; firstName: string; lastName: string };
}

export interface AccountDetail {
  account: Account;
  payments: { _id: string; amountCents: number; createdAt: string }[];
  activity: { _id: string; message: string; createdAt: string }[];
}

export interface PortfolioRow {
  status: string;
  accounts: number;
  outstandingCents: number;
  collectedCents: number;
}

// Runs only on the server, so the API key never reaches the browser.
export async function api(path: string, init: RequestInit = {}) {
  return fetch(`${API_URL}/api${path}`, {
    cache: 'no-store',
    ...init,
    headers: { 'content-type': 'application/json', 'x-api-key': API_KEY, ...init.headers },
  });
}

export async function apiGet<T>(path: string): Promise<T> {
  const res = await api(path);
  if (!res.ok) throw new Error(`API returned ${res.status} for ${path}`);
  return res.json() as Promise<T>;
}
