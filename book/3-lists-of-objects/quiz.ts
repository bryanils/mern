// Quiz 3: lists of objects. Read read.md in this folder first.
// Replace each `// your line here`, save, then run: bun book3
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
import { check, done, Survey } from "../setup";

// 1. Surveys where at least one result is for def.
await check(1, Survey.find({
  // your line here
}));

// 2. Surveys where at least one score is 10 or more.
await check(2, Survey.find({
  // your line here
}));

// 3. Surveys where none of the results are for xyz.
await check(3, Survey.find({
  // your line here
}));

// 4. Surveys where xyz scored less than 8.
await check(4, Survey.find({
  // your line here
}));

// 5. Surveys where abc scored 8 or more.
await check(5, Survey.find({
  // your line here
}));

// 6. Surveys with at least one result that is not for abc.
await check(6, Survey.find({
  // your line here
}));

// 7. Surveys where none of the scores are over 8.
await check(7, Survey.find({
  // your line here
}));

// 8. Surveys where none of the results have a score line.
await check(8, Survey.find({
  // your line here
}));

// 9. Surveys where at least one result has no score line.
await check(9, Survey.find({
  // your line here
}));

await done();
