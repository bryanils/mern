// Lesson 5: more than one collection. Replace each `// your line here`,
// save, then run: bun lesson5
// Most questions take two queries. Step 1 finds a record. Step 2 uses an
// id from that record.
// The early questions give you both steps. Later ones give you less.
// You can use populate instead of step 2. The word in quotes depends on
// the collection you start from. The part in < > tells TypeScript what
// you get there.
//   Consumer: .populate<{ accounts: AccountDoc[] }>("accounts")
//   Account:  .populate<{ consumerId: ConsumerDoc }>("consumerId")
//   Account:  .populate<{ payments: PaymentDoc[] }>("payments")
//   Payment:  .populate<{ accountId: AccountDoc }>("accountId")
// New here: using the result of one query inside the next one. Accounts
// point to consumers, and payments point to accounts.
// Never put a query inside a loop.
// Return plain objects.
// Stuck? Look in docs/MONGO.md under Join and Work with results.
import type { Types } from "mongoose";
import { Account, Consumer, Payment } from "../apps/api/src/models";
import type { AccountDoc, ConsumerDoc, PaymentDoc } from "../apps/api/src/models";
import { runLesson } from "./check";
import { accountListQuery } from "@api/services/accounts";

type Id = Types.ObjectId;

// 1. The consumer who owns account AC-00042. Return the consumer itself,
//    not a list.
async function ownerOf(agencyId: Id): Promise<any> {
  // Step 1: find the account.
  const account = await Account.findOne({
    agencyId,
    accountNumber: "AC-00042",
  }).lean();

  // Step 2: find the consumer whose _id is in that account.
  const rec = await Consumer.findOne({
    agencyId,
    _id: account!.consumerId
  }).lean();
  return rec;
}

// 2. All accounts that belong to Marcus Cole.
async function marcusAccounts(agencyId: Id): Promise<any> {
  // Step 1: find the consumer.
  const consumer = await Consumer.findOne({
    agencyId,
    firstName: "Marcus",
    lastName: "Cole"
  })
  .populate<{ accounts: AccountDoc[] }>("accounts")
  .lean();

  return consumer!.accounts;
}

// 3. The payments made on account AC-00008, smallest first. Return only
//    amountCents, without _id.
async function paymentsOn(agencyId: Id): Promise<any> {
  // Step 1: find the account.
  const account = await Account.findOne({
    agencyId,
    accountNumber: "AC-00008",
  })
  .lean();

  // Step 2: find the payments that have that account's _id.
  const recs = await Payment.find({
    agencyId,
    accountId: account?._id
  })
  .select("amountCents -_id")
  .sort({amountCents: 1})
  .lean();
  return recs;
}

// 4. How much has been paid on account AC-00016 in total? Return the
//    cents.
async function totalPaid(agencyId: Id): Promise<any> {
  // Step 1: find the account.
  const account = await Account.findOne({
    agencyId,
    accountNumber: "AC-00016"
  }).lean();

  // Step 2: find the payments that have that account's _id.
  const recs = await Payment.find({
    agencyId,
    accountId: account?._id
  })
  .select("amountCents -_id")
  .lean();
  return recs.reduce((sum, x) => sum + x.amountCents, 0);
}

// 5. Account AC-00042 with its consumer filled in under consumerId.
//    Return one object, not a list, with only accountNumber and the
//    consumer's firstName and lastName. No _id anywhere.
async function withOwner(agencyId: Id): Promise<any> {
  const rec = await Account.findOne({
    agencyId,
    accountNumber: "AC-00042",
  })
  .select("accountNumber consumerId -_id")
  .populate("consumerId", "firstName lastName -_id")
  .lean();
  console.log(rec);
  return rec;
}

// 6. All accounts that belong to anyone with the last name Kim.
async function kimAccounts(agencyId: Id): Promise<any> {
  // Step 1: find the consumers. There is more than one.
  const consumers = await Consumer.find({
    agencyId,
    // your line here
  }).lean();

  // Step 2: find the accounts of all those consumers. Write this query yourself.
  const recs = null;
  return recs;
}

// 7. Accounts that have had a single payment of more than $4,000.
async function bigPayers(agencyId: Id): Promise<any> {
  // Step 1: find the payments. There is more than one.
  const payments = await Payment.find({
    agencyId,
    // your line here
  }).lean();

  // Step 2: find the accounts those payments belong to. Write this query yourself.
  const recs = null;
  return recs;
}

// 8. Accounts that are not settled, where the consumer has not given
//    consent on any phone.
async function cantContact(agencyId: Id): Promise<any> {
  // Step 1: write this query yourself.

  // Step 2: write this query yourself.
  const recs = null;
  return recs;
}

// 9. What do all the Kims owe together? Return the cents.
async function kimsOwe(agencyId: Id): Promise<any> {
  // Step 1: write this query yourself.

  // Step 2: write this query yourself.
  const recs = null;
  return recs;
}

// 10. The three largest delinquent accounts, largest first. Return each
//     one as { name, accountNumber, balanceCents }, where name is the
//     consumer's full name.
async function callFirst(agencyId: Id): Promise<any> {
  const recs = await Account.find({
    agencyId,
    // your line here
  }).lean();
  return recs;
}

void runLesson(
  {
    ownerOf,
    marcusAccounts,
    paymentsOn,
    totalPaid,
    withOwner,
    kimAccounts,
    bigPayers,
    cantContact,
    kimsOwe,
    callFirst,
  },
  Account,
  Consumer,
  { plainObjects: true },
);
