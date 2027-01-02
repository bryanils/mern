// Quiz 1: filters. Read read.md in this folder first.
// Replace each `// your line here`, save, then run: bun quiz1
//
//   { name: "Leia",  gender: "f", weight: 601, vampires: 33 }
//   { name: "Nimue", gender: "f", weight: 540 }        <- no vampires line
import { runQuiz, Unicorn } from "../setup";

// 1. Male unicorns.
async function maleUnicorns(): Promise<any> {
  const recs = await Unicorn.find({
    gender: "male"
  });
  console.log(recs);
  return recs;
}

// 2. Female unicorns that weigh less than 600.
async function lightFemales(): Promise<any> {
  const recs = await Unicorn.find({
    // your line here
  });
  return recs;
}

// 3. Unicorns that weigh from 600 to 700, including both.
async function from600to700(): Promise<any> {
  const recs = await Unicorn.find({
    // your line here
  });
  return recs;
}

// 4. The unicorns named Leia, Pilot and Dunx.
async function threeByName(): Promise<any> {
  const recs = await Unicorn.find({
    // your line here
  });
  return recs;
}

// 5. Unicorns that have a vampires line.
async function hasVampires(): Promise<any> {
  const recs = await Unicorn.find({
    // your line here
  });
  return recs;
}

// 6. Everyone except Kenny.
async function notKenny(): Promise<any> {
  const recs = await Unicorn.find({
    // your line here
  });
  return recs;
}

// 7. Unicorns that weigh less than 500 or more than 900.
async function lightOrHeavy(): Promise<any> {
  const recs = await Unicorn.find({
    // your line here
  });
  return recs;
}

// 8. Female unicorns that either weigh more than 600 or killed more than
//    50 vampires.
async function strongFemales(): Promise<any> {
  const recs = await Unicorn.find({
    // your line here
  });
  return recs;
}

await runQuiz({
  maleUnicorns,
  lightFemales,
  from600to700,
  threeByName,
  hasVampires,
  notKenny,
  lightOrHeavy,
  strongFemales,
});
