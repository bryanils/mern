'use server';

import { revalidatePath } from 'next/cache';
import { api } from '../../../lib/api';

export async function submitPayment(accountId: string, amountCents: number, idempotencyKey: string) {
  const res = await api(`/accounts/${encodeURIComponent(accountId)}/payments`, {
    method: 'POST',
    headers: { 'idempotency-key': idempotencyKey },
    body: JSON.stringify({ amountCents }),
  });
  if (!res.ok) {
    const body = (await res.json()) as { error: string };
    return { error: body.error };
  }
  revalidatePath(`/accounts/${accountId}`);
  return { error: null };
}
