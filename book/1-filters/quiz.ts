// Quiz 1: filters. Read read.md in this folder first.
// Replace each `// your line here`, save, then run: bun book1
//
//   { name: "Leia",  gender: "f", weight: 601, vampires: 33 }
//   { name: "Nimue", gender: "f", weight: 540 }        <- no vampires line
import { check, done, Unicorn } from "../setup";

// 1. Male unicorns.
await check(1, Unicorn.find({
  // your line here
}));

// 2. Female unicorns that weigh less than 600.
await check(2, Unicorn.find({
  // your line here
}));

// 3. Unicorns that weigh from 600 to 700, including both.
await check(3, Unicorn.find({
  // your line here
}));

// 4. The unicorns named Leia, Pilot and Dunx.
await check(4, Unicorn.find({
  // your line here
}));

// 5. Unicorns that have a vampires line.
await check(5, Unicorn.find({
  // your line here
}));

// 6. Everyone except Kenny.
await check(6, Unicorn.find({
  // your line here
}));

// 7. Unicorns that weigh less than 500 or more than 900.
await check(7, Unicorn.find({
  // your line here
}));

// 8. Female unicorns that either weigh more than 600 or killed more than
//    50 vampires.
await check(8, Unicorn.find({
  // your line here
}));

await done();
