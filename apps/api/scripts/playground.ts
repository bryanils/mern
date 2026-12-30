// Paste examples from docs/MONGO.md below, save, then run: bun play
// Needs `bun dev` in another terminal.
import mongoose, { Types } from 'mongoose';
import ports from '../../../ports.json';
import { Account, Activity, Agency, Consumer, Payment } from '../src/models';
import { stats } from './playground-helpers';

async function play(agencyId: Types.ObjectId) {
  console.log(
    await Account.find({ agencyId, status: 'active' })
      .select('accountNumber balanceCents -_id')
      .sort({ balanceCents: -1 })
      .limit(3)
      .lean(),
  );
}

async function main() {
  // mongoose.set('debug', true); // Uncomment to see every query Mongoose sends.
  await mongoose.connect(`mongodb://127.0.0.1:${ports.database}/fiber?replicaSet=rs0`, { autoIndex: false });
  const agency = await Agency.findOne({ name: 'Acme Recovery' }).lean();
  await play(agency!._id);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
