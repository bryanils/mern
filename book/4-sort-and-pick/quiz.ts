// Quiz 4: sort and pick. Read read.md in this folder first.
// Replace each `// your line here` with a whole query, save, then run:
// bun book4
//
//   { name: "Leia", gender: "f", weight: 601, vampires: 33,
//     loves: ["apple", "watermelon"] }
import { check, done, Unicorn } from "../setup";

// 1. The two lightest unicorns, lightest first. Only name and weight,
//    without _id.
await check(1,
  // your line here
);

// 2. The one unicorn that killed the most vampires. The record itself,
//    not a list.
await check(2,
  // your line here
);

// 3. How many unicorns weigh more than 600? Just the number.
await check(3,
  // your line here
);

// 4. The female unicorns, heaviest first. Only name, without _id.
await check(4,
  // your line here
);

// 5. Everyone, sorted by gender from A to Z. Within each gender, the one
//    that killed the most vampires comes first. Only name, without _id.
await check(5,
  // your line here
);

// 6. Page 2 of all unicorns sorted by name, with 4 on each page. Only
//    name, without _id.
await check(6,
  // your line here
);

// 7. Every different food that somebody loves, each one once.
await check(7,
  // your line here
);

await done();
