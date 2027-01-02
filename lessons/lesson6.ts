// Lesson 6: change data. Replace each `// your line here`, save, then run:
// bun lesson6
// These change real data. The checker looks at the database after each
// one, and then puts everything back.
// Stuck? Look in docs/MONGO.md under Create, Update, Delete and
// Transactions.
import type { Types } from "mongoose";
import mongoose from "mongoose";
import { Account, Activity, Consumer } from "../apps/api/src/models";
import { runLesson } from "./check";

type Id = Types.ObjectId;

// 1. Take $10 off account AC-00010 with one command that also gives you
//    the changed account. Return its new balance in cents.
async function takeTen(agencyId: Id): Promise<any> {
  const rec = await Account.findOneAndUpdate(
    { agencyId, accountNumber: "AC-00010" },
    {
      // your line here
    },
    // your line here
  ).lean();
  return rec!.balanceCents;
}

// 2. Take $1,000 off account AC-00001, but only if it owes at least
//    $1,000. Put that condition in the filter. Return true if it happened,
//    and false if it did not.
async function onlyIfEnough(agencyId: Id): Promise<any> {
  const rec = await Account.findOneAndUpdate(
    {
      agencyId,
      accountNumber: "AC-00001",
      // your line here
    },
    { $inc: { balanceCents: -100000 } },
  ).lean();
  return rec !== null;
}

// 3. Set account AC-99999 to settled. There is no such account. Return how
//    many accounts the filter found.
async function howManyMatched(agencyId: Id): Promise<any> {
  const result = await Account.updateOne(
    { agencyId, accountNumber: "AC-99999" },
    { $set: { status: "settled" } },
  );
  return result; // return only the number
}

// 4. The person with the phone 555-0101 has a new mobile: 555-7777, with
//    consent. Add it to their phones.
async function addPhone(agencyId: Id): Promise<any> {
  await Consumer.updateOne(
    { agencyId, "phones.number": "555-0101" },
    {
      // your line here
    },
  );
  return "done";
}

// 5. The person with the phone 555-0101 now gives consent for that phone.
//    Change only that phone.
async function giveConsent(agencyId: Id): Promise<any> {
  await Consumer.updateOne(
    { agencyId, "phones.number": "555-0101" },
    {
      // your line here
    },
  );
  return "done";
}

// 6. Remove the landline of the person with the phone 555-0102.
async function dropLandline(agencyId: Id): Promise<any> {
  await Consumer.updateOne(
    { agencyId, "phones.number": "555-0102" },
    {
      // your line here
    },
  );
  return "done";
}

// 7. Remove the middleName field from the person with the phone 555-0100.
//    The field must be gone, not empty.
async function removeMiddle(agencyId: Id): Promise<any> {
  await Consumer.updateOne(
    { agencyId, "phones.number": "555-0100" },
    {
      // your line here
    },
  );
  return "done";
}

// 8. Make sure there is a consumer named Nora Quill with an empty list of
//    phones. Use one command that creates her when she is not there.
async function addIfMissing(agencyId: Id): Promise<any> {
  await Consumer.updateOne(
    { agencyId, firstName: "Nora", lastName: "Quill" },
    { $set: { phones: [] } },
    // your line here
  );
  return "done";
}

// 9. Add two notes to account AC-00001 with one command. The messages are
//    "Called" and "Left a voicemail".
async function twoNotes(agencyId: Id): Promise<any> {
  // Step 1: find the account.
  const account = await Account.findOne({
    agencyId,
    // your line here
  }).lean();

  // Step 2: add both notes.
  await Activity.insertMany([
    // your lines here
  ]);
  return "done";
}

// 10. Delete all activity of account AC-00008. Return how many were
//     deleted.
async function deleteHistory(agencyId: Id): Promise<any> {
  // Step 1: find the account.
  const account = await Account.findOne({
    agencyId,
    // your line here
  }).lean();

  // Step 2: delete its activity. Write this command yourself.
  const result = null;
  return result; // return only the number
}

// 11. Delete only the activity with the message "Payment of 2500 cents
//     posted" on account AC-00008. Use the command that never deletes more
//     than one.
async function deleteOneNote(agencyId: Id): Promise<any> {
  // Step 1: write this query yourself.

  // Step 2: write this command yourself.
  return "done";
}

// 12. Take $5 off account AC-00001 and add a note with the message "Paid
//     $5". Both must happen, or neither.
async function payTogether(agencyId: Id): Promise<any> {
  const account = await Account.findOne({
    agencyId,
    accountNumber: "AC-00001",
  }).lean();

  await mongoose.connection.transaction(async (session) => {
    // your lines here
  });
  return "done";
}

// 13. This one crashes halfway, so nothing may change. Something is
//     missing, and the $5 is still taken. Fix it.
async function undoAll(agencyId: Id): Promise<any> {
  const account = await Account.findOne({
    agencyId,
    accountNumber: "AC-00001",
  }).lean();

  try {
    await mongoose.connection.transaction(async (session) => {
      await Account.updateOne(
        { _id: account!._id },
        { $inc: { balanceCents: -500 } },
      );
      throw new Error("crash");
    });
  } catch {
    // The crash is on purpose. Leave this empty.
  }
  return "done";
}

void runLesson(
  {
    takeTen,
    onlyIfEnough,
    howManyMatched,
    addPhone,
    giveConsent,
    dropLandline,
    removeMiddle,
    addIfMissing,
    twoNotes,
    deleteHistory,
    deleteOneNote,
    payTogether,
    undoAll,
  },
  Account,
  Consumer,
  { plainObjects: true },
);
