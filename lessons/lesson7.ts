// Lesson 7: totals with aggregate. Replace each `// your steps here`, save,
// then run: bun lesson7
// Stuck? Look in docs/MONGO.md under Aggregate.
import type { Types } from "mongoose";
import { Account, Consumer } from "../apps/api/src/models";
import { runLesson } from "./check";

type Id = Types.ObjectId;

// 1. For each status: how many accounts there are, and what they owe
//    together. Call them count and balance. Sort by status, from A to Z.
async function perStatus(agencyId: Id): Promise<any> {
  const recs = await Account.aggregate([
    { $match: { agencyId } },
    // your steps here
  ]);
  return recs;
}

// 2. For all active accounts together: the average, the smallest and the
//    largest balance. Call them average, smallest and largest. Return one
//    object without _id.
async function activeNumbers(agencyId: Id): Promise<any> {
  const recs = await Account.aggregate([
    { $match: { agencyId, status: "active" } },
    // your steps here
  ]);
  return recs[0];
}

// 3. How many mobile phones have consent true, and how many have false?
//    Leave out phones with no consent line. One result looks like { _id:
//    true, count: 5 }. Put false first.
async function mobilesPerAnswer(agencyId: Id): Promise<any> {
  const recs = await Consumer.aggregate([
    { $match: { agencyId } },
    // your steps here
  ]);
  return recs;
}

// 4. How many delinquent accounts owe under $1,000, from $1,000 up to
//    $2,000, and from $2,000 up to $5,000? One result looks like { _id: 0,
//    count: 5 }, where _id is the start of the range in cents.
async function balanceRanges(agencyId: Id): Promise<any> {
  const recs = await Account.aggregate([
    { $match: { agencyId, status: "delinquent" } },
    // your steps here
  ]);
  return recs;
}

// 5. Due dates where the accounts owe more than $35,000 together. Call it
//    owed. Largest first.
async function busyDays(agencyId: Id): Promise<any> {
  const recs = await Account.aggregate([
    { $match: { agencyId } },
    // your steps here
  ]);
  return recs;
}

// 6. The five people who owe the most in total, most first. Return only
//    name and owed, where name is the full name.
async function topFive(agencyId: Id): Promise<any> {
  const recs = await Account.aggregate([
    { $match: { agencyId } },
    // your steps here
  ]);
  return recs;
}

void runLesson(
  {
    perStatus,
    activeNumbers,
    mobilesPerAnswer,
    balanceRanges,
    busyDays,
    topFive,
  },
  Account,
  Consumer,
  { plainObjects: true },
);
