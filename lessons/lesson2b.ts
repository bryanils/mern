// Lesson 2b: every way to say "not" about a list. Do lesson 1b first.
// Replace each `// your line here`, save, then run: bun lesson2b
// Stuck? Look in docs/MONGO.md under Arrays.
//
// Every question is about phones, which is a list. A real record:
//
//   {
//     firstName: "Dev",
//     phones: [
//       { number: "555-0102", type: "mobile" },       <- no consent line at all
//       { number: "555-0202", type: "landline", consent: true },
//     ],
//   }
//
// consent can be true, false or missing. Missing means nobody has asked
// yet, and that is not the same as false.
//
// The examples use these five people and their pets:
//
//   Ana: [dog, vaccinated]  [cat, not vaccinated]
//   Ben: [cat, vaccinated]
//   Cy:  [dog, not vaccinated]
//   Di:  [fish, no vaccinated line]
//   Eli: [dog, vaccinated]  [cat, no vaccinated line]
import type { Types } from "mongoose";
import { Account, Consumer } from "../apps/api/src/models";
import { runLesson } from "./check";

type Id = Types.ObjectId;

// ---------------------------------------------------------------------
// PART A: NONE of them have this
//
//   Nobody with a dog                    Ben and Di
//   Nobody with a vaccinated pet         Cy and Di
//
// Having it even once puts you out. Di counts. Her line is missing, so
// it is not true.
// ---------------------------------------------------------------------

// 1. Consumers where none of the phones have the number 555-0110.
async function noneIsThisNumber(agencyId: Id): Promise<any> {
  const recs = await Consumer.find({
    agencyId,
    "phones.number": {$ne: "555-0110"}
  });
  return recs;
}

// 2. Consumers where none of the phones have consent true.
async function noneSaidYes(agencyId: Id): Promise<any> {
  const recs = await Consumer.find({
    agencyId,
    "phones.consent": {$ne: true}
  });
  return recs;
}

// 3. Consumers where none of the phones have consent false.
async function noneSaidNo(agencyId: Id): Promise<any> {
  const recs = await Consumer.find({
    agencyId,
    "phones.consent": {$ne: false}
  });
  return recs;
}

// ---------------------------------------------------------------------
// PART B: AT LEAST ONE of them says false
//
//   At least one pet says not vaccinated     Ana and Cy
//
// One is enough. Ana is in, even though her dog is vaccinated. Di and
// Eli are not in, because a missing line is not a false.
// ---------------------------------------------------------------------

// 4. Consumers where at least one phone has consent false.
async function oneSaidNo(agencyId: Id): Promise<any> {
  const recs = await Consumer.find({
    agencyId,
    phones: {$elemMatch: {consent: false}}
  });
  return recs;
}

// ---------------------------------------------------------------------
// PART C: NONE of them have any of these
//
//   Nobody with a dog or a fish          Ben
// ---------------------------------------------------------------------

// 5. Consumers where none of the phones have the number 555-0107 or
//    555-0213.
async function noneOfTheseNumbers(agencyId: Id): Promise<any> {
  const recs = await Consumer.find({
    agencyId,
    "phones.number": {$nin: ["555-0107", "555-0213"]}
  });
  return recs;
}

// ---------------------------------------------------------------------
// PART D: ONE of them is this, but not that
//
//   Has a dog that says not vaccinated   Cy
//
// Both things must be true of the same pet. Ana is out, because her
// unvaccinated pet is the cat.
// ---------------------------------------------------------------------

// 6. Consumers with a mobile phone that has consent false.
async function mobileSaidNo(agencyId: Id): Promise<any> {
  const recs = await Consumer.find({
    agencyId,
    phones: {$elemMatch: {type: "mobile", consent: false}}
  });
  return recs;
}

// 7. Consumers with a landline phone that does not have consent. Phones
//    with no consent line count too.
async function landlineNoConsent(agencyId: Id): Promise<any> {
  const recs = await Consumer.find({
    agencyId,
    phones: {$elemMatch: {type: "landline", 
      consent: {$ne: true}}}
  });
  return recs;
}

// ---------------------------------------------------------------------
// PART E: the line is missing
//
//   None of the pets have the line       Di
//   At least one pet is missing it       Di and Eli
//
// Eli is the difference. One of the two pets has the line and one doesn't.
// ---------------------------------------------------------------------

// 8. Consumers where none of the phones have a consent line.
async function noneWereAsked(agencyId: Id): Promise<any> {
  const recs = await Consumer.find({
    agencyId,
    "phones.consent": {$exists: false}
  });
  return recs;
}

// 9. Consumers where at least one phone has no consent line.
async function oneNotAsked(agencyId: Id): Promise<any> {
  const recs = await Consumer.find({
    agencyId,
    phones: {$elemMatch: {consent: {$exists: false}}}
  });
  return recs;
}

void runLesson(
  {
    noneIsThisNumber,
    noneSaidYes,
    noneSaidNo,
    oneSaidNo,
    noneOfTheseNumbers,
    mobileSaidNo,
    landlineNoConsent,
    noneWereAsked,
    oneNotAsked,
  },
  Account,
  Consumer,
);
