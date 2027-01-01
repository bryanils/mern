// Lesson 1: reading data. Replace each `return null` with a query, save,
// then run: bun lesson1
// Stuck? Look in docs/MONGO.md under Find, Arrays and Shape results.
import type { Types } from "mongoose";
import { Account, Agency, Consumer } from "../apps/api/src/models";
import { runLesson } from "./check";
import { accountListQuery } from "@api/services/accounts";

type Id = Types.ObjectId;

// 1. All delinquent accounts for this agency.
async function delinquent(agencyId: Id): Promise<any> {
  const accountRecs = await Account.find({
    agencyId: agencyId,
    status: "delinquent",
  });

  return accountRecs;
}

// 2. Accounts that are active OR delinquent, with a balance from $1,000
//    to $2,000 inclusive. Use one filter. Remember how this app stores
//    money.
async function midBalance(agencyId: Id): Promise<any> {
  const recs = await Account.find({
    agencyId: agencyId,
    status: { $in: ["delinquent", "active"] },
    balanceCents: { $gte: 100000, $lte: 200000 },
  });
  return recs;
}

// 3. The three highest balances, largest first. Return only
//    accountNumber and balanceCents, without _id.
async function topThree(agencyId: Id): Promise<any> {
  const recs = Account.find({
    agencyId: agencyId,
  })
    .select("accountNumber balanceCents -_id")
    .sort({ balanceCents: "desc" })
    .limit(3);
  return recs;
}

// 4. The consumers in this agency who have the phone number 555-0203.
async function byPhone(agencyId: Id): Promise<any> {
  const recs = Consumer.find({
    agencyId,
    "phones.number": "555-0203",
  });
  return recs;
}

void runLesson(
  { delinquent, midBalance, topThree, byPhone },
  Account,
  Consumer,
);
