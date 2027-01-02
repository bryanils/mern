// Lesson 8: find the bug. Every function gives the wrong answer or crashes.
// Fix each one, save, then run: bun lesson8
// Stuck? Look in docs/MONGO.md under Debugging. To see every query
// Mongoose sends, put mongoose.set("debug", true) at the start of one.
import type { Types } from "mongoose";
import mongoose from "mongoose";
import { Account, Consumer } from "../apps/api/src/models";
import { runLesson } from "./check";

type Id = Types.ObjectId;

// 1. How many people have the last name Kim? This returns nothing.
async function howManyKims(agencyId: Id): Promise<any> {
  const recs: any = Consumer.find({ agencyId, lastName: "Kim" }).lean();
  return recs.length;
}

// 2. All delinquent accounts. This list is empty, with no error.
async function emptyList(agencyId: Id): Promise<any> {
  const recs = await Account.find({ agencyId, state: "delinquent" } as any).lean();
  return recs;
}

// 3. Accounts that owe from $1,000 to $2,000. This finds too many.
async function tooMany(agencyId: Id): Promise<any> {
  const atLeast = { balanceCents: { $gte: 100000 } };
  const atMost = { balanceCents: { $lte: 200000 } };
  const recs = await Account.find({ agencyId, ...atLeast, ...atMost }).lean();
  return recs;
}

// 4. What do all accounts owe together? The id arrives as text, like it
//    does from a web address. This finds nothing.
async function textId(agencyId: Id): Promise<any> {
  const id = String(agencyId);
  const recs = await Account.aggregate([
    { $match: { agencyId: id } },
    { $group: { _id: null, total: { $sum: "$balanceCents" } } },
  ]);
  return recs[0]?.total ?? 0;
}

// 5. What do all accounts that have a payment owe together? This total is
//    too high.
async function totalTooHigh(agencyId: Id): Promise<any> {
  const recs = await Account.aggregate([
    { $match: { agencyId } },
    { $lookup: { from: "payments", localField: "_id", foreignField: "accountId", as: "payments" } },
    { $unwind: "$payments" },
    { $group: { _id: null, total: { $sum: "$balanceCents" } } },
  ]);
  return recs[0].total;
}

// 6. Take $10 off account AC-00010 and return the new balance. This
//    returns the old one.
async function oldValue(agencyId: Id): Promise<any> {
  const rec = await Account.findOneAndUpdate(
    { agencyId, accountNumber: "AC-00010" },
    { $inc: { balanceCents: -1000 } },
  ).lean();
  return rec!.balanceCents;
}

// 7. Set the balance of account AC-00010 to $100. Nothing changes, with no
//    error.
async function nothingChanged(agencyId: Id): Promise<any> {
  await Account.updateOne(
    { agencyId, accountNumber: "AC-00010" },
    { $set: { balance: 10000 } } as any,
  );
  return "done";
}

// 8. Ten payments of $5 arrive at the same moment on account AC-00001.
//    Together they should take off $50. This loses some of them.
async function tenAtOnce(agencyId: Id): Promise<any> {
  const payFive = async () => {
    const account = await Account.findOne({ agencyId, accountNumber: "AC-00001" });
    account!.balanceCents -= 500;
    await account!.save();
  };
  await Promise.all(Array.from({ length: 10 }, payFive));
  return "done";
}

// 9. Account AC-00001 already exists, so this crashes. Catch the error and
//    return its code, which is a number.
async function duplicate(agencyId: Id): Promise<any> {
  const { _id, ...copy } = (await Account.findOne({ agencyId, accountNumber: "AC-00001" }).lean())!;
  await Account.create(copy);
  return 0;
}

// 10. A visitor sends an id that is not a real id, and this crashes. Check
//     the id before the query, and return "bad id" when it is wrong.
async function badId(agencyId: Id): Promise<any> {
  const id: string = "hello";
  const rec = await Account.findOne({ agencyId, _id: id }).lean();
  return rec;
}

void runLesson(
  {
    howManyKims,
    emptyList,
    tooMany,
    textId,
    totalTooHigh,
    oldValue,
    nothingChanged,
    tenAtOnce,
    duplicate,
    badId,
  },
  Account,
  Consumer,
  { plainObjects: true },
);
