// Lesson 5b: populate. Replace each `// your line here`, save, then run:
// bun lesson5b
// Stuck? Look in docs/MONGO.md under Join.
//
// The word in quotes depends on the collection you start from. The part in
// < > tells TypeScript what you get there.
//   Consumer: .populate<{ accounts: AccountDoc[] }>("accounts")
//   Account:  .populate<{ consumerId: ConsumerDoc }>("consumerId")
//   Account:  .populate<{ payments: PaymentDoc[] }>("payments")
//   Payment:  .populate<{ accountId: AccountDoc }>("accountId")
import type { Types } from "mongoose";
import { Account, Consumer, Payment } from "../apps/api/src/models";
import type { AccountDoc, ConsumerDoc, PaymentDoc } from "../apps/api/src/models";
import { runLesson } from "./check";

type Id = Types.ObjectId;

// 1. Marcus Cole, with his accounts filled in. Return Marcus.
async function marcusFilled(agencyId: Id): Promise<any> {
  const consumer = await Consumer.findOne({
    agencyId,
    firstName: "Marcus",
    lastName: "Cole",
  })
    // your line here
    .lean();
  return consumer;
}

// 2. Only the accounts of Priya Kim. Start from Consumer.
async function priyaAccounts(agencyId: Id): Promise<any> {
  const consumer = await Consumer.findOne({
    agencyId,
    // your line here
  })
    // your line here
    .lean();
  return consumer; // return only the accounts
}

// 3. Only the payments made on account AC-00008. Start from Account.
async function paymentsInside(agencyId: Id): Promise<any> {
  const account = await Account.findOne({
    agencyId,
    // your line here
  })
    // your line here
    .lean();
  return account; // return only the payments
}

// 4. The full name of the person who owns account AC-00010. Return a
//    string, like "Ana Brooks".
async function ownerName(agencyId: Id): Promise<any> {
  const account = await Account.findOne({
    agencyId,
    // your line here
  })
    // your line here
    .lean();
  return account; // return only the name
}

// 5. The account number that the largest payment was made on. Start from
//    Payment. Return a string, like "AC-00001".
async function biggestPaymentAccount(agencyId: Id): Promise<any> {
  const payment = await Payment.findOne({
    agencyId,
  })
    // your line here
    .lean();
  return payment; // return only the account number
}

// 6. All accounts that belong to anyone with the last name Cole, in one
//    list. Start from Consumer.
async function allColeAccounts(agencyId: Id): Promise<any> {
  const consumers = await Consumer.find({
    agencyId,
    // your line here
  })
    // your line here
    .lean();
  return consumers; // each person has their own list, so join the lists
}

void runLesson(
  {
    marcusFilled,
    priyaAccounts,
    paymentsInside,
    ownerName,
    biggestPaymentAccount,
    allColeAccounts,
  },
  Account,
  Consumer,
  { plainObjects: true },
);
