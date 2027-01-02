// Lesson 4: filters with a catch. Replace each `// your line here`, save,
// then run: bun lesson4
// New here: OR, two conditions on the same phone, dates, part of a word,
// and comparing two fields.
// Several of these have an obvious answer that is wrong. Read each
// question twice.
// Return plain objects.
// Stuck? Look in docs/MONGO.md under Find, Arrays, Shape results
// and Work with results.
import type { Types } from "mongoose";
import { Account, Consumer } from "../apps/api/src/models";
import { runLesson } from "./check";

type Id = Types.ObjectId;

// 1. Accounts that are delinquent, or owe more than $4,000, or both.
async function lateOrLarge(agencyId: Id): Promise<any> {
  const recs = await Account.find({ agencyId }).lean();

  const filt = recs.filter((x) => {
    if (x.status == "delinquent" || x.balanceCents >= 400000) return x;
  });
  return filt;
}

// 2. Active accounts that owe either less than $600 or more than $4,000.
async function activeExtremes(agencyId: Id): Promise<any> {
  const recs = await Account.find({ agencyId, status: "active" })
    .where({
      $or: [
        { balanceCents: { $lt: 60000 } },
        { balanceCents: { $gt: 400000 } },
      ],
    })
    .lean();

  return recs;
}

// 3. Accounts due from January 3 to January 5, 2027, including both
//    days, that are not settled.
async function dueWindow(agencyId: Id): Promise<any> {
  const recs = await Account.find({ agencyId })
    .where({
      $and: [
        { dueDate: { $gte: "2027-01-03" } },
        { dueDate: { $lte: "2027-01-05" } },
      ],
    })
    .where({ status: { $ne: "settled" } })
    .lean();
  //console.log(recs);
  return recs;
}

// 4. Consumers with a lowercase r anywhere in their first name.
async function hasAnR(agencyId: Id): Promise<any> {
  const recs = await Consumer.find({ agencyId })
    .where({ firstName: /r/ })
    .lean();
  //console.log(recs);
  return recs;
}

// 5. Consumers we can text. They need a mobile phone, and that same
//    phone must have consent.
async function textable(agencyId: Id): Promise<any> {
  const recs = await Consumer.find({
    agencyId,
    phones: { $elemMatch: { type: "mobile", consent: true } },
  }).lean();
  return recs;
}

// 6. Consumers who have not given consent on any of their phones.
async function neverConsented(agencyId: Id): Promise<any> {
  const recs = await Consumer.find({
    agencyId,
    "phones.consent": { $ne: true },
  }).lean();
  return recs;
}

// 7. Consumers with no middle name who have a landline with consent.
async function landlineNoMiddle(agencyId: Id): Promise<any> {
  const recs = await Consumer.find({
    agencyId,
    middleName: {$exists: false},
    phones: {$elemMatch: 
      {consent: true, type: "landline"}}
  }).lean();
  return recs;
}

// 8. Accounts where nothing has been paid yet. The balance is still the
//    original amount.
async function nothingPaid(agencyId: Id): Promise<any> {
  const recs = await Account.find({
    agencyId,
    $expr: 
    {$eq: ["$balanceCents", "$originalCents"]}
  }).lean();
  console.log(recs);
  return recs;
}

// 9. The three largest delinquent accounts where nothing has been paid
//    yet, largest first. Return only accountNumber and balanceCents,
//    without _id.
async function stuckThree(agencyId: Id): Promise<any> {
  const recs = await Account.find({
    agencyId,
    status: "delinquent",
    $expr: 
    {$eq: ["$balanceCents", "$originalCents"]}
  })
  .select("accountNumber balanceCents -_id")
  .sort({balanceCents: -1})
  .limit(3).lean();
  return recs;
}

// 10. The full names of consumers we can text, leaving out anyone named
//     Kim. Sort by last name, then by first name. Return a list of
//     strings, like "Ana Brooks".
async function callList(agencyId: Id): Promise<any> {
  const recs = await Consumer.find({
    agencyId,
    firstName: {$ne: "Kim"},
    lastName: {$ne: "Kim"},
    phones: {$elemMatch: {type: "mobile", consent: true}}
  })
  .select("firstName lastName -_id")
  .sort({lastName: 1})
  .sort({firstName: 1})
  .lean();
  const names = recs.map((x) => `${x.firstName} ${x. lastName}`);
  return names;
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
