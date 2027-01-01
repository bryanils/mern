// Lesson 3: using what comes back. Replace each `return null`, save,
// then run: bun lesson3
// New here: one thing instead of a list, counting, paging, sorting by
// two fields, and working with results in JavaScript.
// From now on, return plain objects, not Mongoose documents. The checker
// fails you if you don't.
// Stuck? Look in docs/MONGO.md under Find, Shape results, Count,
// Work with results and Update.
import type { Types } from "mongoose";
import { Account, Consumer } from "../apps/api/src/models";
import { runLesson } from "./check";
import { accountListQuery } from "@api/services/accounts";

type Id = Types.ObjectId;

// 1. Active accounts that owe at least $3,000, soonest due date first.
//    When two are due on the same day, the bigger balance comes first.
async function dueFirst(agencyId: Id): Promise<any> {
  const recs = await Account.find({
    agencyId,
    status: "active",
    balanceCents: {$gte: 300000},
  })
  .sort({dueDate: 1, balanceCents: -1})
  .lean();
  return recs;
}

// 2. Page 3 of the delinquent accounts, sorted by account number, with
//    10 on each page. Return only accountNumber, without _id.
async function pageThree(agencyId: Id): Promise<any> {
  const recs = await Account.find({
    agencyId,
    status:  "delinquent"
  })
  .select("accountNumber -_id")
  .sort({accountNumber: 1})
  .skip(20)
  .limit(10)
  .lean();
  return recs;
}

// 3. The one active account with the largest balance. Return the account
//    itself, not a list.
async function biggestActive(agencyId: Id): Promise<any> {
  const rec = await Account.findOne({
    agencyId,
    status: "active",
  })
    .sort({ balanceCents: -1 })
    .lean();

  return rec;
}

// 4. How many accounts owe more than $2,000? Return the number. Let
//    Mongo do the counting.
async function countOwing(agencyId: Id): Promise<any> {
  const recs = await Account.find({
    agencyId,
    balanceCents: { $gt: 200000 },
  }).countDocuments();
  return recs;
}

// 5. Does any delinquent account owe more than $4,400? Return true or
//    false.
async function anyHuge(agencyId: Id): Promise<any> {
  const rec =
    (await Account.exists({
      agencyId,
      status: "delinquent",
      balanceCents: { $gt: 440000 },
    }).lean()) !== null;
  return rec;
}

// 6. Every different first name in this agency, each one once, from A to
//    Z. Return a list of strings.
async function firstNames(agencyId: Id): Promise<any> {
  const names = await Consumer.find({
    agencyId,
  }).distinct("firstName");

  const sorted = names.sort();
  return sorted;
}

// 7. The full names of everyone with the last name Reyes, from A to Z.
//    Return a list of strings, like "Ana Reyes".
async function reyesNames(agencyId: Id): Promise<any> {
  const names = await Consumer.find({
    agencyId,
    lastName: "Reyes",
  }).select("firstName lastName -_id");
  const sorted = names.map((x) => `${x.firstName} ${x.lastName}`).sort();
  return sorted;
}

// 8. What do all the delinquent accounts owe together? Load them, add
//    them up in JavaScript and return the cents.
async function totalDelinquent(agencyId: Id): Promise<any> {
  const recs = await Account.find({
    agencyId,
  })
    .where({ status: "delinquent" })
    .select("balanceCents -_id")
    .lean();
  const list = recs.reduce((acc, x) => acc + x.balanceCents, 0);
  //console.log(list);
  return list;
}

// 9. The average balance of the ten largest active accounts, rounded to
//    the nearest cent. Return the number.
async function averageTopTen(agencyId: Id): Promise<any> {
  const recs = await Account.find({
    agencyId,
    status: "active",
  })
    .sort({ balanceCents: -1 })
    .limit(10)
    .lean();

  const val = recs.flatMap((x) => x.balanceCents).reduce((x, y) => (x += y), 0);

  return Math.round(val / recs.length);
}

// 10. Someone paid $25 on account AC-00001. Load the account, take $25
//     off its balance in JavaScript, save it, and return the new balance
//     in cents. This one changes real data. The checker puts it back
//     afterwards.
async function takePayment(agencyId: Id): Promise<any> {
  const newBaL = await Account.findOneAndUpdate(
    {
      agencyId,
      accountNumber: "AC-00001",
    },
    {
      $inc: { balanceCents: -2500 },
    },
    { new: true },
  ).lean();
  return newBaL?.balanceCents ?? null;
}

void runLesson(
  {
    dueFirst,
    pageThree,
    biggestActive,
    countOwing,
    anyHuge,
    firstNames,
    reyesNames,
    totalDelinquent,
    averageTopTen,
    takePayment,
  },
  Account,
  Consumer,
  { plainObjects: true },
);
