// Lesson 2b: every way to say "not" about a list. Do lesson 1b first.
// Replace each `// your line here`, save, then run: bun lesson2b
//
// Every question is about phones, which is a list. A real record:
//
//   {
//     firstName: "Priya",
//     phones: [
//       { number: "555-0102", type: "mobile",   consent: false },
//       { number: "555-0202", type: "landline", consent: true },
//     ],
//   }
//
// consent is always there. A "no" is written down as false, so $exists
// can't help you in this lesson.
//
// The examples use these three people and their pets:
//
//   Ana: [dog, vaccinated]  [cat, not vaccinated]
//   Ben: [cat, vaccinated]
//   Cy:  [dog, not vaccinated]
import type { Types } from "mongoose";
import { Account, Consumer } from "../apps/api/src/models";
import { runLesson } from "./check";

type Id = Types.ObjectId;

// ---------------------------------------------------------------------
// PART A: NONE of them have this
//
//   "pets.type": { $ne: "dog" }          finds Ben
//   "pets.vaccinated": { $ne: true }     finds Cy
//
// Name the thing you don't want. Anyone who has it even once is out.
// ---------------------------------------------------------------------

// 1. Consumers where none of the phones have the number 555-0110.
async function noneIsThisNumber(agencyId: Id): Promise<any> {
  const recs = await Consumer.find({
    agencyId,
    // your line here
  });
  return recs;
}

// 2. Consumers where none of the phones have consent true.
async function noneSaidYes(agencyId: Id): Promise<any> {
  const recs = await Consumer.find({
    agencyId,
    // your line here
  });
  return recs;
}

// 3. Consumers where none of the phones have consent false.
async function noneSaidNo(agencyId: Id): Promise<any> {
  const recs = await Consumer.find({
    agencyId,
    // your line here
  });
  return recs;
}

// ---------------------------------------------------------------------
// PART B: AT LEAST ONE of them says false
//
//   "pets.vaccinated": false             finds Ana and Cy
//
// This looks for a false, and one is enough. Ana is in, even though her
// dog is vaccinated. In Part A, $ne: true kept her out.
// ---------------------------------------------------------------------

// 4. Consumers where at least one phone has consent false.
async function oneSaidNo(agencyId: Id): Promise<any> {
  const recs = await Consumer.find({
    agencyId,
    // your line here
  });
  return recs;
}

// ---------------------------------------------------------------------
// PART C: NONE of them have any of these
//
//   "pets.type": { $nin: ["dog", "fish"] }     finds Ben
// ---------------------------------------------------------------------

// 5. Consumers where none of the phones have the number 555-0107 or
//    555-0213.
async function noneOfTheseNumbers(agencyId: Id): Promise<any> {
  const recs = await Consumer.find({
    agencyId,
    // your line here
  });
  return recs;
}

// ---------------------------------------------------------------------
// PART D: ONE of them is this, but not that
//
//   pets: { $elemMatch: { type: "dog", vaccinated: false } }     finds Cy
//
// The same pet must be a dog and be unvaccinated. Ana is out, because
// her unvaccinated pet is the cat. $elemMatch goes on the list itself,
// so there is no dot. The editor won't suggest it, so type it out.
// ---------------------------------------------------------------------

// 6. Consumers with a mobile phone that does not have consent.
async function mobileSaidNo(agencyId: Id): Promise<any> {
  const recs = await Consumer.find({
    agencyId,
    // your line here
  });
  return recs;
}

// 7. Consumers with a landline phone that does not have consent.
async function landlineSaidNo(agencyId: Id): Promise<any> {
  const recs = await Consumer.find({
    agencyId,
    // your line here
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
    landlineSaidNo,
  },
  Account,
  Consumer,
);
