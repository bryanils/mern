// Quiz 8: indexes. Read read.md in this folder first.
// Replace each `// your line here`, save, then run: bun book8
//
// The indexes are removed again after every question.
import { check, done, Unicorn } from "../setup";

// 1. There are 12 unicorns and no indexes. How many records does Mongo
//    read for Unicorn.find({ name: "Leia" })? Just type the number.
await check(1,
  // your line here
);

// For 2 to 5, write the whole createIndex command.

// 2. An index that helps this query:
//      Unicorn.find({ weight: 600 })
await check(2,
  // your line here
);

// 3. An index that makes sure no two unicorns have the same name.
await check(3,
  // your line here
);

// 4. One index for this query, so that Mongo doesn't have to sort:
//      Unicorn.find({ gender: "f" }).sort({ weight: -1 })
await check(4,
  // your line here
);

// 5. One index for this query, so that Mongo doesn't have to sort and
//    reads only the records it returns:
//      Unicorn.find({ gender: "m", vampires: { $gt: 50 } })
//        .sort({ weight: 1 })
await check(5,
  // your line here
);

await done();
