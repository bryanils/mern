// Lesson 4: filters with a catch. Replace each `return null`, save, then
// run: bun lesson4
// New here: OR, two conditions on the same phone, dates, part of a word,
// and comparing two fields.
// Several of these have an obvious answer that is wrong. Read each
// question twice.
// Return plain objects.
// Stuck? Look in docs/MONGO.md under Find and Arrays.
import type { Types } from "mongoose";
import { Account, Consumer } from "../apps/api/src/models";
import { runLesson } from "./check";

type Id = Types.ObjectId;

// 1. Accounts that are delinquent, or owe more than $4,000, or both.
async function lateOrLarge(agencyId: Id): Promise<any> {
  return null;
}

// 2. Active accounts that owe either less than $600 or more than $4,000.
async function activeExtremes(agencyId: Id): Promise<any> {
  return null;
}

// 3. Accounts due from January 3 to January 5, 2027, including both
//    days, that are not settled.
async function dueWindow(agencyId: Id): Promise<any> {
  return null;
}

// 4. Consumers with a lowercase r anywhere in their first name.
async function hasAnR(agencyId: Id): Promise<any> {
  return null;
}

// 5. Consumers we can text. They need a mobile phone, and that same
//    phone must have consent.
async function textable(agencyId: Id): Promise<any> {
  return null;
}

// 6. Consumers who have not given consent on any of their phones.
async function neverConsented(agencyId: Id): Promise<any> {
  return null;
}

// 7. Consumers with no middle name who have a landline with consent.
async function landlineNoMiddle(agencyId: Id): Promise<any> {
  return null;
}

// 8. Accounts where nothing has been paid yet. The balance is still the
//    original amount.
async function nothingPaid(agencyId: Id): Promise<any> {
  return null;
}

// 9. The three largest delinquent accounts where nothing has been paid
//    yet, largest first. Return only accountNumber and balanceCents,
//    without _id.
async function stuckThree(agencyId: Id): Promise<any> {
  return null;
}

// 10. The full names of consumers we can text, leaving out anyone named
//     Kim. Sort by last name, then by first name. Return a list of
//     strings, like "Ana Brooks".
async function callList(agencyId: Id): Promise<any> {
  return null;
}

void runLesson(
  {
    lateOrLarge,
    activeExtremes,
    dueWindow,
    hasAnR,
    textable,
    neverConsented,
    landlineNoMiddle,
    nothingPaid,
    stuckThree,
    callList,
  },
  Account,
  Consumer,
  { plainObjects: true },
);
