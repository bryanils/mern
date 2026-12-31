// Lesson 1b: every way to say "not" about one plain field.
// Replace each `// your line here`, save, then run: bun lesson1b
//
// Real records:
//
//   { firstName: "Ana",    lastName: "Reyes", middleName: "Lee" }
//   { firstName: "Marcus", lastName: "Cole" }      <- no middleName line at all
//
// The examples use these four people:
//
//   { name: "Ana", color: "red" }
//   { name: "Ben", color: "blue" }
//   { name: "Cy",  color: "green" }
//   { name: "Di" }                                 <- no color line at all
import type { Types } from "mongoose";
import { Account, Consumer } from "../apps/api/src/models";
import { runLesson } from "./check";

type Id = Types.ObjectId;

// ---------------------------------------------------------------------
// PART A: it is not this
//
//   color: { $ne: "red" }          finds Ben, Cy and Di
//
// Di counts. She has no color, so her color is not red.
// ---------------------------------------------------------------------

// 1. Accounts where the status is not delinquent.
async function isNotDelinquent(agencyId: Id): Promise<any> {
  const recs = await Account.find({
    agencyId,
    status: {$ne: "delinquent"}
  });
  return recs;
}

// 2. Consumers whose last name is not Kim.
async function isNotKim(agencyId: Id): Promise<any> {
  const recs = await Consumer.find({
    agencyId,
    lastName: {$ne: "Kim"}
  });
  return recs;
}

// 3. Consumers whose middle name is not Rose. People with no middle name
//    count too.
async function middleIsNotRose(agencyId: Id): Promise<any> {
  const recs = await Consumer.find({
    agencyId,
    middleName: {$ne: "Rose"}
  }).lean();
  console.log(recs);
  return recs;
}

// ---------------------------------------------------------------------
// PART B: it is none of these
//
//   color: { $nin: ["red", "blue"] }     finds Cy and Di
//
// $nin means "not in this list".
// ---------------------------------------------------------------------

// 4. Consumers whose first name is not Ana and not Omar.
async function notAnaOrOmar(agencyId: Id): Promise<any> {
  const recs = await Consumer.find({
    agencyId,
    firstName: {$nin: ["Ana", "Omar"]}
  })
  .lean();
  return recs;
}

// 5. Consumers whose last name is not Kim, not Cole and not Shah.
async function notKimColeOrShah(agencyId: Id): Promise<any> {
  const recs = await Consumer.find({
    agencyId,
    lastName: {$nin: ["Kim", "Cole", "Shah"]}
  });
  return recs;
}

// ---------------------------------------------------------------------
// PART C: it was never filled in
//
//   color: { $exists: false }      finds Di
//
// There is no value to compare here. You only ask if the line is there.
// ---------------------------------------------------------------------

// 6. Consumers who have no middle name.
async function hasNoMiddle(agencyId: Id): Promise<any> {
  const recs = await Consumer.find({
    agencyId,
    middleName: {$exists: false}
  });
  return recs;
}

// ---------------------------------------------------------------------
// PART D: it does not contain this
//
//   color: /e/                     finds Ana, Ben and Cy (red, blue, green)
//   color: { $not: /l/ }           finds Ana, Cy and Di
//
// $ne needs a whole value. For part of a word, put $not around the
// pattern.
// ---------------------------------------------------------------------

// 7. Consumers with no lowercase r anywhere in their first name.
async function noRInFirst(agencyId: Id): Promise<any> {
  const recs = await Consumer.find({
    agencyId,
    firstName: {$not: /r/}
  });
  return recs;
}

// 8. Consumers with no lowercase a anywhere in their last name.
async function noAInLast(agencyId: Id): Promise<any> {
  const recs = await Consumer.find({
    agencyId,
    // your line here
  });
  return recs;
}

void runLesson(
  {
    isNotDelinquent,
    isNotKim,
    middleIsNotRose,
    notAnaOrOmar,
    notKimColeOrShah,
    hasNoMiddle,
    noRInFirst,
    noAInLast,
  },
  Account,
  Consumer,
);
