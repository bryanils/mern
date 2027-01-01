// Quiz 2: lists. Read read.md in this folder first.
// Replace each `// your line here`, save, then run: bun book2
//
//   { name: "Leia", gender: "f", loves: ["apple", "watermelon"] }
import { check, done, Unicorn } from "../setup";

// 1. Unicorns that love carrot.
await check(1, Unicorn.find({
  // your line here
}));

// 2. Unicorns that love lemon or sugar.
await check(2, Unicorn.find({
  // your line here
}));

// 3. Unicorns that don't love apple.
await check(3, Unicorn.find({
  // your line here
}));

// 4. Unicorns that love neither grape nor carrot.
await check(4, Unicorn.find({
  // your line here
}));

// 5. Unicorns that love both grape and carrot.
await check(5, Unicorn.find({
  // your line here
}));

// 6. Unicorns that love exactly one thing.
await check(6, Unicorn.find({
  // your line here
}));

// 7. Male unicorns that don't love grape.
await check(7, Unicorn.find({
  // your line here
}));

await done();
