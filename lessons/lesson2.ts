// Lesson 2: more practice finding data. Replace each `return null` with
// a query, save, then run: bun lesson2
// Do them in any order. The fields are in apps/api/src/models/index.ts.
// Money is in cents.
// Stuck? Look in docs/MONGO.md under Find, Arrays and Shape results.
import type { Types } from "mongoose";
import { Account, Consumer } from "../apps/api/src/models";
import { runLesson } from "./check";
import { accountListQuery } from "@api/services/accounts";
import { toUSVString } from "node:util";

type Id = Types.ObjectId;

// 1. All settled accounts.
async function settled(agencyId: Id): Promise<any> {
  const recs = Account.find({agencyId, status: "settled"});
  return recs;
}

// 2. All consumers with the first name Ana.
async function anas(agencyId: Id): Promise<any> {
  const recs = Consumer.find({agencyId, firstName: "Ana"});
  return recs;
}

// 3. The consumers named Priya Kim.
async function priyaKim(agencyId: Id): Promise<any> {
  const recs = Consumer.find({agencyId, firstName: "Priya", lastName: "Kim"});
  return recs;
}

// 4. Accounts with a balance over $4,000.
async function bigBalances(agencyId: Id): Promise<any> {
  const recs = Account.find({
    agencyId,
    balanceCents: {$gt: 400000}, 
  })
  return recs;
}

// 5. Accounts that are not settled. Do it without listing the other
//    statuses.
async function notSettled(agencyId: Id): Promise<any> {
  const recs = Account.find({
    agencyId, 
    status: {$ne: "settled"},
  })
  return recs;
}

// 6. Consumers with the first name Omar or Grace.
async function omarOrGrace(agencyId: Id): Promise<any> {
  const recs = Consumer.find({
    agencyId,
    firstName: {$in: ["Omar", "Grace"]},
  });
  return recs;
}

// 7. Consumers who have the phone number 555-0142.
async function byNumber(agencyId: Id): Promise<any> {
  const recs = Consumer.find({
    agencyId,
    "phones.number": "555-0142"
  });
  return recs;
}

// 8. Consumers who have the phone number 555-0107 or 555-0213.
async function byEitherNumber(agencyId: Id): Promise<any> {
  const recs = Consumer.find({
    agencyId,
    "phones.number": {$in: ["555-0107", "555-0213"]}
  });
  return recs;
}

// 9. The five smallest balances among accounts that are not settled,
//    smallest first. Return only accountNumber and balanceCents, without
//    _id.
async function smallestFive(agencyId: Id): Promise<any> {
  const recs = await Account.find({
    agencyId,
    status: {$ne: "settled"}
  })
  .select("accountNumber balanceCents -_id")
  .sort({balanceCents: 1})
  .limit(5);
  return recs;
}

// 10. The three largest balances among delinquent accounts that owe less
//     than $3,000, largest first. Return only accountNumber and
//     balanceCents, without _id.
async function delinquentTopThree(agencyId: Id): Promise<any> {
  const recs = Account.find({
    agencyId,
    status: "delinquent",
    balanceCents: {$lt: 300000 }
  })
  .select("accountNumber balanceCents -_id")
  .sort({balanceCents: -1})
  .limit(3);
  return recs;
}

// 11. Consumers who have a middle name, but it isn't Lee.
async function middleNotLee(agencyId: Id): Promise<any> {
  const recs = Consumer.find({
    agencyId, 
    middleName: {$exists: true, $ne: "Lee"}
  });
  return recs;
}

void runLesson(
  {
    settled,
    anas,
    priyaKim,
    bigBalances,
    notSettled,
    omarOrGrace,
    byNumber,
    byEitherNumber,
    smallestFive,
    delinquentTopThree,
    middleNotLee,
  },
  Account,
  Consumer,
);
