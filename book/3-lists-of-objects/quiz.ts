// Quiz 3: lists of objects. Read read.md in this folder first.
// Replace each `// your line here`, save, then run: bun quiz3
//
//   survey 1: abc 10, xyz 5
//   survey 2: abc 8,  xyz 7
//   survey 3: abc 7,  xyz 8
//   survey 4: abc 7,  def 8
//   survey 5: abc 9
//   survey 6: xyz with no score line
//   survey 7: abc 6,  xyz with no score line
//
// Written out, survey 1 is:
//
//   { name: "survey 1", results: [
//     { product: "abc", score: 10 },
//     { product: "xyz", score: 5 },
//   ] }
import { runQuiz, Survey } from "../setup";

// 1. Surveys where at least one result is for def.
async function hasDef(): Promise<any> {
  const recs = await Survey.find({
    // your line here
  });
  return recs;
}

// 2. Surveys where at least one score is 10 or more.
async function scoredTenPlus(): Promise<any> {
  const recs = await Survey.find({
    // your line here
  });
  return recs;
}

// 3. Surveys where none of the results are for xyz.
async function noXyz(): Promise<any> {
  const recs = await Survey.find({
    // your line here
  });
  return recs;
}

// 4. Surveys where xyz scored less than 8.
async function xyzUnder8(): Promise<any> {
  const recs = await Survey.find({
    // your line here
  });
  return recs;
}

// 5. Surveys where abc scored 8 or more.
async function abc8OrMore(): Promise<any> {
  const recs = await Survey.find({
    // your line here
  });
  return recs;
}

// 6. Surveys with at least one result that is not for abc.
async function oneNotAbc(): Promise<any> {
  const recs = await Survey.find({
    // your line here
  });
  return recs;
}

// 7. Surveys where none of the scores are over 8.
async function noneOver8(): Promise<any> {
  const recs = await Survey.find({
    // your line here
  });
  return recs;
}

// 8. Surveys where none of the results have a score line.
async function noScores(): Promise<any> {
  const recs = await Survey.find({
    // your line here
  });
  return recs;
}

// 9. Surveys where at least one result has no score line.
async function oneWithoutScore(): Promise<any> {
  const recs = await Survey.find({
    // your line here
  });
  return recs;
}

await runQuiz({
  hasDef,
  scoredTenPlus,
  noXyz,
  xyzUnder8,
  abc8OrMore,
  oneNotAbc,
  noneOver8,
  noScores,
  oneWithoutScore,
});
