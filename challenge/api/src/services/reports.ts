import { Account, Payment } from '../models';

export interface PortfolioRow {
  status: string;
  accounts: number;
  outstandingCents: number;
  collectedCents: number;
}

export async function portfolioReport(agencyId: string) {
  return Account.aggregate<PortfolioRow>([
    { $match: { agencyId } },
    {
      $lookup: {
        from: Payment.collection.name,
        localField: '_id',
        foreignField: 'accountId',
        as: 'payments',
      },
    },
    { $unwind: { path: '$payments', preserveNullAndEmptyArrays: true } },
    {
      $group: {
        _id: '$status',
        accounts: { $sum: 1 },
        outstandingCents: { $sum: '$balanceCents' },
        collectedCents: { $sum: '$payments.amountCents' },
      },
    },
    { $project: { _id: 0, status: '$_id', accounts: 1, outstandingCents: 1, collectedCents: 1 } },
    { $sort: { status: 1 } },
  ]);
}
