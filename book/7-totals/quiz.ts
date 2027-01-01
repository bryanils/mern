// Quiz 7: totals. Read read.md in this folder first.
// Replace each `// your steps here`, save, then run: bun book7
// Each step is its own { }, with a comma after it.
//
//   Unicorn: { name: "Leia", gender: "f", weight: 601, vampires: 33,
//              loves: ["apple", "watermelon"] }
//   Task:    { _id: 6, name: "fix the wall", hours: 6, employee: 812 }
import { check, done, Task, Unicorn } from "../setup";

// 1. The total weight of each gender. Call it total.
//    One result looks like { _id: "f", total: 123 }.
await check(1, Unicorn.aggregate([
  // your steps here
]));

// 2. How many unicorns of each gender weigh more than 600? Call it
//    count.
await check(2, Unicorn.aggregate([
  // your steps here
]));

// 3. The largest weight in each gender. Call it heaviest.
await check(3, Unicorn.aggregate([
  // your steps here
]));

// 4. How many vampires did all the unicorns kill together? Call it
//    total. One result, with _id: null.
await check(4, Unicorn.aggregate([
  // your steps here
]));

// 5. The three foods that the most unicorns love, with how many love
//    each one. Call it count. Most loved first. When two are tied, sort
//    them from A to Z.
await check(5, Unicorn.aggregate([
  // your steps here
]));

// 6. The total hours of each employee's tasks. Call it hours. Most hours
//    first. The _id is the employee's id.
await check(6, Task.aggregate([
  // your steps here
]));

// 7. The same as 6, but only employees with more than 14 hours in total.
await check(7, Task.aggregate([
  // your steps here
]));

// 8. The two employees with the most hours in total, most first. Only
//    name and hours, without _id.
await check(8, Task.aggregate([
  // your steps here
]));

await done();
