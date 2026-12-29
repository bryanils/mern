import { HttpError } from '../errors';
import { Account, Consumer } from '../models';

export async function getConsumer(agencyId: string, consumerId: string) {
  const consumer = await Consumer.findOne({ _id: consumerId, agencyId }).lean();
  if (!consumer) throw new HttpError(404, 'Consumer not found');

  const accounts = await Account.find({ agencyId, consumerId }).sort({ dueDate: 1 }).lean();
  return { consumer, accounts };
}

// Consumers we may text: they need a mobile number that has consent.
export async function listTextable(agencyId: string) {
  return Consumer.find({ agencyId, phones: { $elemMatch: { type: 'mobile', consent: true } } })
    .sort({ lastName: 1 })
    .limit(500)
    .lean();
}
