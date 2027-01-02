// Quiz 5: change data. Read read.md in this folder first.
// Finish each `await Unicorn` line, save, then run: bun quiz5
// Picking the right command is part of every question.
//
// The data goes back to normal after every question.
//
//   { name: "Pilot", gender: "m", weight: 650, vampires: 54,
//     loves: ["apple", "watermelon"] }
import { runQuiz, Unicorn } from "../setup";

// 1. Pilot now weighs 660.
async function pilotWeight(): Promise<any> {
  const result = await Unicorn; // your line here
  return result;
}

// 2. Raleigh killed 3 more vampires. Don't work out the new number
//    yourself.
async function raleighKills(): Promise<any> {
  const result = await Unicorn; // your line here
  return result;
}

// 3. Ayna now loves apple too.
async function aynaApple(): Promise<any> {
  const result = await Unicorn; // your line here
  return result;
}

// 4. Leia doesn't love watermelon anymore.
async function leiaWatermelon(): Promise<any> {
  const result = await Unicorn; // your line here
  return result;
}

// 5. Every male unicorn got a shot. Give them vaccinated: true.
async function maleShots(): Promise<any> {
  const result = await Unicorn; // your line here
  return result;
}

// 6. Every unicorn over 700 went on a diet and lost 10.
async function dietOver700(): Promise<any> {
  const result = await Unicorn; // your line here
  return result;
}

// 7. Kenny now weighs 700 and killed one more vampire. Use one command.
async function kennyBoth(): Promise<any> {
  const result = await Unicorn; // your line here
  return result;
}

// 8. Delete every unicorn that killed fewer than 40 vampires.
async function deleteWeak(): Promise<any> {
  const result = await Unicorn; // your line here
  return result;
}

// 9. Add a new female unicorn named Star who weighs 500.
async function addStar(): Promise<any> {
  const result = await Unicorn; // your line here
  return result;
}

await runQuiz({
  pilotWeight,
  raleighKills,
  aynaApple,
  leiaWatermelon,
  maleShots,
  dietOver700,
  kennyBoth,
  deleteWeak,
  addStar,
});
