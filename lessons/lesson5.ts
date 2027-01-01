// Lesson 5: more than one collection. Replace each `return null`, save,
// then run: bun lesson5
// New here: using the result of one query inside the next one. Accounts
// point to consumers, and payments point to accounts.
// Never put a query inside a loop.
// Return plain objects.
// Stuck? Look in docs/MONGO.md under Join and Work with results.
import type { Types } from "mongoose";
import { Account, Consumer, Payment } from "../apps/api/src/models";
import { runLesson } from "./check";

type Id = Types.ObjectId;

// 1. The consumer who owns account AC-00042. Return the consumer itself,
//    not a list.
async function ownerOf(agencyId: Id): Promise<any> {
  return null;
}

// 2. All accounts that belong to Marcus Cole.
async function marcusAccounts(agencyId: Id): Promise<any> {
  return null;
}

// 3. The payments made on account AC-00008, smallest first. Return only
//    amountCents, without _id.
async function paymentsOn(agencyId: Id): Promise<any> {
  return null;
}

// 4. How much has been paid on account AC-00012 in total? Return the
//    cents.
async function totalPaid(agencyId: Id): Promise<any> {
  return null;
}

// 5. Account AC-00042 with its consumer filled in under consumerId.
//    Return one object, not a list, with only accountNumber and the
//    consumer's firstName and lastName. No _id anywhere.
async function withOwner(agencyId: Id): Promise<any> {
  return null;
}

// 6. All accounts that belong to anyone with the last name Kim.
async function kimAccounts(agencyId: Id): Promise<any> {
  return null;
}

// 7. Accounts that have had a single payment of more than $4,000.
async function bigPayers(agencyId: Id): Promise<any> {
  return null;
}

// 8. Accounts that are not settled, where the consumer has not given
//    consent on any phone.
async function cantContact(agencyId: Id): Promise<any> {
  return null;
}

// 9. What do all the Kims owe together? Return the cents.
async function kimsOwe(agencyId: Id): Promise<any> {
  return null;
}

// 10. The three largest delinquent accounts, largest first. Return each
//     one as { name, accountNumber, balanceCents }, where name is the
//     consumer's full name.
async function callFirst(agencyId: Id): Promise<any> {
  return null;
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
