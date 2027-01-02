// Quiz 4: sort and pick. Read read.md in this folder first.
// Replace each `// your line here`, save, then run: bun quiz4
// Questions 2, 3 and 7 stop at `await Unicorn`, because picking the right
// command is part of the question.
//
//   { name: "Leia", gender: "f", weight: 601, vampires: 33,
//     loves: ["apple", "watermelon"] }
import { runQuiz, Unicorn } from "../setup";

// 1. The two lightest unicorns, lightest first. Only name and weight,
//    without _id.
async function twoLightest(): Promise<any> {
  const recs = await Unicorn.find()
    // your line here
    .lean();
  return recs;
}

// 2. The one unicorn that killed the most vampires. The record itself,
//    not a list.
async function mostVampires(): Promise<any> {
  const recs = await Unicorn; // your line here
  return recs;
}

// 3. How many unicorns weigh more than 600? Just the number.
async function countOver600(): Promise<any> {
  const recs = await Unicorn; // your line here
  return recs;
}

// 4. The female unicorns, heaviest first. Only name, without _id.
async function femalesByWeight(): Promise<any> {
  const recs = await Unicorn.find({
    // your line here
  })
    // your line here
    .lean();
  return recs;
}

// 5. Everyone, sorted by gender from A to Z. Within each gender, the one
//    that killed the most vampires comes first. Only name, without _id.
async function byGenderThenVampires(): Promise<any> {
  const recs = await Unicorn.find()
    // your line here
    .lean();
  return recs;
}

// 6. Page 2 of all unicorns sorted by name, with 4 on each page. Only
//    name, without _id.
async function pageTwo(): Promise<any> {
  const recs = await Unicorn.find()
    // your line here
    .lean();
  return recs;
}

// 7. Every different food that somebody loves, each one once.
async function everyFood(): Promise<any> {
  const recs = await Unicorn; // your line here
  return recs;
}

await runQuiz({
  twoLightest,
  mostVampires,
  countOver600,
  femalesByWeight,
  byGenderThenVampires,
  pageTwo,
  everyFood,
});
