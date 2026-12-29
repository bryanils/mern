import { apiGet, type AccountDetail } from '../../../lib/api';
import { date, money } from '../../../lib/format';
import { PaymentForm } from './payment-form';

export default async function AccountPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { account, payments, activity } = await apiGet<AccountDetail>(`/accounts/${id}`);

  return (
    <>
      <h1 className="text-xl font-semibold">
        {account.accountNumber}: {account.consumerId.firstName} {account.consumerId.lastName}
      </h1>
      <p className="mt-2">
        <span className="text-2xl font-semibold tabular-nums">{money(account.balanceCents)}</span>{' '}
        <span className="text-slate-600">of {money(account.originalCents)}, {account.status}</span>
      </p>

      {account.balanceCents > 0 && <PaymentForm accountId={id} />}

      <div className="mt-8 grid gap-8 sm:grid-cols-2">
        <section>
          <h2 className="font-semibold">Payments</h2>
          <ul className="mt-2 text-sm">
            {payments.map((p) => <li key={p._id} className="py-1 tabular-nums">{date(p.createdAt)}: {money(p.amountCents)}</li>)}
          </ul>
          {payments.length === 0 && <p className="text-sm text-slate-600">No payments yet.</p>}
        </section>
        <section>
          <h2 className="font-semibold">Activity</h2>
          <ul className="mt-2 text-sm">
            {activity.map((a) => <li key={a._id} className="py-1">{date(a.createdAt)}: {a.message}</li>)}
          </ul>
          {activity.length === 0 && <p className="text-sm text-slate-600">No activity yet.</p>}
        </section>
      </div>
    </>
  );
}
