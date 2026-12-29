import type { QueryFilter } from 'mongoose';
import { HttpError } from '../errors';
import { Account, Activity, Payment, type AccountDoc } from '../models';

export interface ListParams {
  status?: AccountDoc['status'];
  limit: number;
  cursor?: string;
}

const encodeCursor = (account: AccountDoc) =>
  Buffer.from(JSON.stringify({ dueDate: account.dueDate, id: account._id })).toString('base64url');

function decodeCursor(cursor: string): { dueDate: Date; id: string } {
  try {
    const { dueDate, id } = JSON.parse(Buffer.from(cursor, 'base64url').toString());
    const parsed = new Date(dueDate);
    if (Number.isNaN(parsed.getTime()) || !/^[a-f0-9]{24}$/.test(id)) throw new Error();
    return { dueDate: parsed, id };
  } catch {
    throw new HttpError(400, 'Invalid cursor');
  }
}

export function accountListQuery(agencyId: string, { status, limit, cursor }: ListParams) {
  const filter: QueryFilter<AccountDoc> = { agencyId };
  if (status) filter.status = status;
  if (cursor) {
    const { dueDate, id } = decodeCursor(cursor);
    // Many accounts share a due date, so _id breaks the tie.
    filter.$or = [{ dueDate: { $gt: dueDate } }, { dueDate, _id: { $gt: id } }];
  }
  return Account.find(filter)
    .sort({ dueDate: 1, _id: 1 })
    .limit(limit + 1);
}

export async function listAccounts(agencyId: string, params: ListParams) {
  const rows = await accountListQuery(agencyId, params)
    .populate('consumerId', 'firstName lastName')
    .lean();
  const items = rows.slice(0, params.limit);
  const last = items.at(-1);
  return { items, nextCursor: rows.length > params.limit && last ? encodeCursor(last) : null };
}

export async function getAccount(agencyId: string, accountId: string) {
  const account = await Account.findOne({ _id: accountId, agencyId })
    .populate('consumerId', 'firstName lastName phones')
    .lean();
  if (!account) throw new HttpError(404, 'Account not found');

  const [payments, activity] = await Promise.all([
    Payment.find({ agencyId, accountId }).sort({ createdAt: -1 }).limit(50).lean(),
    Activity.find({ agencyId, accountId }).sort({ createdAt: -1 }).limit(50).lean(),
  ]);
  return { account, payments, activity };
}
