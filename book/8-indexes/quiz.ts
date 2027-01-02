// Quiz 8: indexes. Read read.md in this folder first.
// Replace each `// your line here`, save, then run: bun quiz8
//
// The indexes are removed again after every question.
import { runQuiz, Unicorn } from "../setup";

// 1. There are 12 unicorns and no indexes. How many records does Mongo
//    read for Unicorn.find({ name: "Leia" })? Just type the number.
async function recordsRead(): Promise<any> {
  const answer = null; // your number here
  return answer;
}

// 2. An index that helps this query:
//      Unicorn.find({ weight: 600 })
async function findByWeight(): Promise<any> {
  const result = await Unicorn.collection.createIndex({
    // your line here
  });
  return result;
}

// 3. An index that makes sure no two unicorns have the same name.
async function noSameNames(): Promise<any> {
  const result = await Unicorn.collection.createIndex({
    // your line here
  });
  return result;
}

// 4. One index for this query, so that Mongo doesn't have to sort:
//      Unicorn.find({ gender: "f" }).sort({ weight: -1 })
async function femalesSorted(): Promise<any> {
  const result = await Unicorn.collection.createIndex({
    // your line here
  });
  return result;
}

// 5. One index for this query, so that Mongo doesn't have to sort and
//    reads only the records it returns:
//      Unicorn.find({ gender: "m", vampires: { $gt: 50 } })
//        .sort({ weight: 1 })
async function maleHunters(): Promise<any> {
  const result = await Unicorn.collection.createIndex({
    // your line here
  });
  return result;
}

await runQuiz({
  recordsRead,
  findByWeight,
  noSameNames,
  femalesSorted,
  maleHunters,
});
