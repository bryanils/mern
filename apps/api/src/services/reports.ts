import { Types } from 'mongoose';
import { Account, Payment } from '../models';

export interface PortfolioRow {
  status: string;
  accounts: number;
  outstandingCents: number;
  collectedCents: number;
}

export async function portfolioReport(agencyId: string) {
  return Account.aggregate<PortfolioRow>([
    // Mongoose does not cast aggregation pipelines, so convert the id here.
    { $match: { agencyId: new Types.ObjectId(agencyId) } },
    {
      $lookup: {
        from: Payment.collection.name,
        localField: '_id',
        foreignField: 'accountId',
        as: 'payments',
      },
    },
    // Total per account first, so each account stays a single document.
    { $set: { collectedCents: { $sum: '$payments.amountCents' } } },
    {
      $group: {
        _id: '$status',
        accounts: { $sum: 1 },
        outstandingCents: { $sum: '$balanceCents' },
        collectedCents: { $sum: '$collectedCents' },
      },
    },
    { $project: { _id: 0, status: '$_id', accounts: 1, outstandingCents: 1, collectedCents: 1 } },
    { $sort: { status: 1 } },
  ]);
}
