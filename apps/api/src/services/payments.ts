import mongoose from 'mongoose';
import { HttpError } from '../errors';
import { Account, Activity, Payment } from '../models';

export interface PaymentInput {
  agencyId: string;
  accountId: string;
  amountCents: number;
  idempotencyKey: string;
}

const isDuplicateKey = (err: unknown) => (err as { code?: number }).code === 11000;

async function findExisting({ agencyId, accountId, amountCents, idempotencyKey }: PaymentInput) {
  const existing = await Payment.findOne({ agencyId, idempotencyKey }).lean();
  if (existing && (String(existing.accountId) !== accountId || existing.amountCents !== amountCents)) {
    throw new HttpError(409, 'Idempotency key already used for a different payment');
  }
  return existing;
}

export async function postPayment(input: PaymentInput) {
  const { agencyId, accountId, amountCents, idempotencyKey } = input;

  const account = await Account.findOne({ _id: accountId, agencyId }).lean();
  if (!account) throw new HttpError(404, 'Account not found');

  const existing = await findExisting(input);
  if (existing) return { payment: existing, replayed: true };

  try {
    const payment = await mongoose.connection.transaction(async (session) => {
      const [created] = await Payment.create([{ agencyId, accountId, amountCents, idempotencyKey }], { session });

      await Activity.create(
        [{ agencyId, accountId, type: 'payment', message: `Payment of ${amountCents} cents posted` }],
        { session },
      );

      // The filter and the decrement are one atomic operation on the current balance.
      const updated = await Account.findOneAndUpdate(
        { _id: accountId, agencyId, balanceCents: { $gte: amountCents } },
        { $inc: { balanceCents: -amountCents } },
        { session, returnDocument: 'after' },
      );
      if (!updated) throw new HttpError(409, 'Payment exceeds the balance');

      if (updated.balanceCents === 0) {
        await Account.updateOne({ _id: accountId, agencyId }, { $set: { status: 'settled' } }, { session });
      }
      return created!.toObject();
    });
    return { payment, replayed: false };
  } catch (err) {
    // A concurrent request with the same key won the race.
    if (isDuplicateKey(err)) {
      const winner = await findExisting(input);
      if (winner) return { payment: winner, replayed: true };
    }
    throw err;
  }
}
