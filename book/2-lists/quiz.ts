// Quiz 2: lists. Read read.md in this folder first.
// Replace each `// your line here`, save, then run: bun quiz2
//
//   { name: "Leia", gender: "f", loves: ["apple", "watermelon"] }
import { runQuiz, Unicorn } from "../setup";

// 1. Unicorns that love carrot.
async function lovesCarrot(): Promise<any> {
  const recs = await Unicorn.find({
    // your line here
  });
  return recs;
}

// 2. Unicorns that love lemon or sugar.
async function lovesLemonOrSugar(): Promise<any> {
  const recs = await Unicorn.find({
    // your line here
  });
  return recs;
}

// 3. Unicorns that don't love apple.
async function noApple(): Promise<any> {
  const recs = await Unicorn.find({
    // your line here
  });
  return recs;
}

// 4. Unicorns that love neither grape nor carrot.
async function noGrapeNoCarrot(): Promise<any> {
  const recs = await Unicorn.find({
    // your line here
  });
  return recs;
}

// 5. Unicorns that love both grape and carrot.
async function grapeAndCarrot(): Promise<any> {
  const recs = await Unicorn.find({
    // your line here
  });
  return recs;
}

// 6. Unicorns that love exactly one thing.
async function lovesOneThing(): Promise<any> {
  const recs = await Unicorn.find({
    // your line here
  });
  return recs;
}

// 7. Male unicorns that don't love grape.
async function malesNoGrape(): Promise<any> {
  const recs = await Unicorn.find({
    // your line here
  });
  return recs;
}

await runQuiz({
  lovesCarrot,
  lovesLemonOrSugar,
  noApple,
  noGrapeNoCarrot,
  grapeAndCarrot,
  lovesOneThing,
  malesNoGrape,
});
