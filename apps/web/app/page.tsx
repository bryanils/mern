import Link from 'next/link';
import { apiGet, type Account, type PortfolioRow } from '../lib/api';
import { date, money } from '../lib/format';

const STATUSES = ['active', 'delinquent', 'settled'];

interface Props {
  searchParams: Promise<{ status?: string; cursor?: string }>;
}

export default async function Home({ searchParams }: Props) {
  const { status, cursor } = await searchParams;
  const query = new URLSearchParams({ limit: '15' });
  if (status) query.set('status', status);
  if (cursor) query.set('cursor', cursor);

  const [{ rows }, { items, nextCursor }] = await Promise.all([
    apiGet<{ rows: PortfolioRow[] }>('/reports/portfolio'),
    apiGet<{ items: Account[]; nextCursor: string | null }>(`/accounts?${query}`),
  ]);

  const next = new URLSearchParams();
  if (status) next.set('status', status);
  if (nextCursor) next.set('cursor', nextCursor);

  return (
    <>
      <h1 className="text-xl font-semibold">Portfolio</h1>
      <section className="mt-4 grid gap-4 sm:grid-cols-3">
        {rows.map((row) => (
          <div key={row.status} className="rounded border border-slate-200 bg-white p-4">
            <h2 className="text-sm capitalize text-slate-600">{row.status} ({row.accounts})</h2>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{money(row.outstandingCents)}</p>
            <p className="text-sm text-slate-600">{money(row.collectedCents)} collected</p>
          </div>
        ))}
      </section>

      <nav aria-label="Filter by status" className="mt-8 flex gap-4 text-sm">
        <Link href="/" aria-current={status ? undefined : 'page'} className="aria-[current]:font-semibold">All</Link>
        {STATUSES.map((s) => (
          <Link key={s} href={`/?status=${s}`} aria-current={s === status ? 'page' : undefined}
            className="capitalize aria-[current]:font-semibold">{s}</Link>
        ))}
      </nav>

      <div className="mt-3 overflow-x-auto rounded border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-slate-600">
            <tr>
              <th className="p-3">Account</th>
              <th className="p-3">Consumer</th>
              <th className="p-3">Status</th>
              <th className="p-3">Due</th>
              <th className="p-3 text-right">Balance</th>
            </tr>
          </thead>
          <tbody>
            {items.map((a) => (
              <tr key={a._id} className="border-b border-slate-100 last:border-0">
                <td className="p-3">
                  <Link href={`/accounts/${a._id}`} className="text-blue-700 underline">{a.accountNumber}</Link>
                </td>
                <td className="p-3">{a.consumerId.firstName} {a.consumerId.lastName}</td>
                <td className="p-3 capitalize">{a.status}</td>
                <td className="p-3 tabular-nums">{date(a.dueDate)}</td>
                <td className="p-3 text-right tabular-nums">{money(a.balanceCents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {nextCursor && <Link href={`/?${next}`} className="mt-4 inline-block text-blue-700 underline">Next page</Link>}
    </>
  );
}
