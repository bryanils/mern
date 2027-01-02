// Quiz 7: totals. Read read.md in this folder first.
// Replace each `// your steps here`, save, then run: bun quiz7
// Each step is its own { }, with a comma after it.
//
//   Unicorn: { name: "Leia", gender: "f", weight: 601, vampires: 33,
//              loves: ["apple", "watermelon"] }
//   Task:    { _id: 6, name: "fix the wall", hours: 6, employee: 812 }
import { runQuiz, Task, Unicorn } from "../setup";

// 1. The total weight of each gender. Call it total.
//    One result looks like { _id: "f", total: 123 }.
async function weightPerGender(): Promise<any> {
  const recs = await Unicorn.aggregate([
    // your steps here
  ]);
  return recs;
}

// 2. How many unicorns of each gender weigh more than 600? Call it
//    count.
async function countPerGender(): Promise<any> {
  const recs = await Unicorn.aggregate([
    // your steps here
  ]);
  return recs;
}

// 3. The largest weight in each gender. Call it heaviest.
async function heaviestPerGender(): Promise<any> {
  const recs = await Unicorn.aggregate([
    // your steps here
  ]);
  return recs;
}

// 4. How many vampires did all the unicorns kill together? Call it
//    total. One result, with _id: null.
async function allVampires(): Promise<any> {
  const recs = await Unicorn.aggregate([
    // your steps here
  ]);
  return recs;
}

// 5. The three foods that the most unicorns love, with how many love
//    each one. Call it count. Most loved first. When two are tied, sort
//    them from A to Z.
async function topFoods(): Promise<any> {
  const recs = await Unicorn.aggregate([
    // your steps here
  ]);
  return recs;
}

// 6. The total hours of each employee's tasks. Call it hours. Most hours
//    first. The _id is the employee's id.
async function hoursPerEmployee(): Promise<any> {
  const recs = await Task.aggregate([
    // your steps here
  ]);
  return recs;
}

// 7. The same as 6, but only employees with more than 14 hours in total.
async function over14Hours(): Promise<any> {
  const recs = await Task.aggregate([
    // your steps here
  ]);
  return recs;
}

// 8. The two employees with the most hours in total, most first. Only
//    name and hours, without _id.
async function topTwoNames(): Promise<any> {
  const recs = await Task.aggregate([
    // your steps here
  ]);
  return recs;
}

await runQuiz({
  weightPerGender,
  countPerGender,
  heaviestPerGender,
  allVampires,
  topFoods,
  hoursPerEmployee,
  over14Hours,
  topTwoNames,
});
