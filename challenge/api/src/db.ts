import mongoose from 'mongoose';
import { Account, Activity, Agency, Consumer, Payment } from './models';

export async function connectDb(uri: string) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5_000 });
  // Creates collections and indexes, and fails startup if an index cannot be built.
  await Promise.all([Agency, Consumer, Account, Payment, Activity].map((m) => m.init()));
}
