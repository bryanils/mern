'use client';

import { useRef, useState, useTransition, type SubmitEvent } from 'react';
import { submitPayment } from './actions';

export function PaymentForm({ accountId }: { accountId: string }) {
  const [amount, setAmount] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  // One key per intended payment. A retry after a network failure reuses it.
  const attempt = useRef<{ cents: number; key: string } | null>(null);

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const cents = Math.round(Number(amount) * 100);
    if (attempt.current?.cents !== cents) attempt.current = { cents, key: crypto.randomUUID() };
    const { key } = attempt.current;

    startTransition(async () => {
      try {
        const result = await submitPayment(accountId, cents, key);
        setError(result.error);
        attempt.current = null;
        if (!result.error) setAmount('');
      } catch {
        setError('Could not reach the server. Try again: you will not be charged twice.');
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 flex flex-wrap items-end gap-3">
      <label className="text-sm">
        Payment amount (USD)
        <input
          type="number" min="0.01" step="0.01" required value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="mt-1 block rounded border border-slate-400 bg-white px-3 py-2"
        />
      </label>
      <button type="submit" disabled={pending} className="rounded bg-blue-700 px-4 py-2 text-white disabled:opacity-60">
        {pending ? 'Posting…' : 'Post payment'}
      </button>
      {error && <p role="alert" className="w-full text-sm text-red-700">{error}</p>}
    </form>
  );
}
