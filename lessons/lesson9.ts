// Lesson 9: how it works. Replace each `// your line here` or `null`, save,
// then run: bun lesson9
// Stuck? Look in docs/MONGO.md under Find, Arrays, Shape results, Indexes
// and Design.
import type { Types } from "mongoose";
import { Account, Consumer } from "../apps/api/src/models";
import { runLesson } from "./check";

type Id = Types.ObjectId;

// 1. Consumers whose FIRST phone has consent true.
async function firstPhoneYes(agencyId: Id): Promise<any> {
  const recs = await Consumer.find({
    agencyId,
    // your line here
  }).lean();
  return recs;
}

// 2. Consumers whose middle name is missing or null. Do it without
//    $exists.
async function noMiddleNull(agencyId: Id): Promise<any> {
  const recs = await Consumer.find({
    agencyId,
    // your line here
  }).lean();
  return recs;
}

// 3. The last account on the page was AC-00050. Get the next 10 by account
//    number, without using skip.
async function afterLastSeen(agencyId: Id): Promise<any> {
  const recs = await Account.find({
    agencyId,
    // your line here
  })
    // your line here
    .lean();
  return recs;
}

// 4. No index starts with originalCents. How many records does Mongo read
//    for this query? Return the number from the report.
async function recordsRead(agencyId: Id): Promise<any> {
  const report: any = await Account.find({ originalCents: 50000 }).explain("executionStats");
  return report; // return only the number
}

// 5. The same question for a query that has an index. Write it yourself:
//    one account by agencyId and the account number AC-00010.
async function withIndex(agencyId: Id): Promise<any> {
  const report = null;
  return report; // return only the number
}

// 6. There is an index on agencyId, then status, then dueDate. Which one
//    of these can use it? Return "a" or "b".
//      a: find({ status: "active" })
//      b: find({ agencyId })
async function indexOrder(agencyId: Id): Promise<any> {
  const answer = null;
  return answer;
}

// 7. A person has one or two phones, and you always show them together
//    with the person. Return "inside" to keep them in the consumer, or
//    "separate" for their own collection.
async function wherePhones(agencyId: Id): Promise<any> {
  const answer = null;
  return answer;
}

// 8. An account gets new payments for years, and you search them by
//    themselves. Return "inside" or "separate".
async function wherePayments(agencyId: Id): Promise<any> {
  const answer = null;
  return answer;
}

// 9. How many MB can one document be at most? Return the number.
async function largestDocument(agencyId: Id): Promise<any> {
  const answer = null;
  return answer;
}

// 10. Who checks that a record fits the schema? Return "mongoose" or
//     "mongodb".
async function whoChecks(agencyId: Id): Promise<any> {
  const answer = null;
  return answer;
}

// 11. Which one is AWS's own database, and not real MongoDB? Return
//     "Atlas" or "DocumentDB".
async function whoseDatabase(agencyId: Id): Promise<any> {
  const answer = null;
  return answer;
}

void runLesson(
  {
    firstPhoneYes,
    noMiddleNull,
    afterLastSeen,
    recordsRead,
    withIndex,
    indexOrder,
    wherePhones,
    wherePayments,
    largestDocument,
    whoChecks,
    whoseDatabase,
  },
  Account,
  Consumer,
  { plainObjects: true },
);
