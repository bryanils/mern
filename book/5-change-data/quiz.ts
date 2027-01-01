// Quiz 5: change data. Read read.md in this folder first.
// Replace each `// your line here` with a whole command, save, then run:
// bun book5
//
// The data goes back to normal after every question.
//
//   { name: "Pilot", gender: "m", weight: 650, vampires: 54,
//     loves: ["apple", "watermelon"] }
import { check, done, Unicorn } from "../setup";

// 1. Pilot now weighs 660.
await check(1,
  // your line here
);

// 2. Raleigh killed 3 more vampires. Don't work out the new number
//    yourself.
await check(2,
  // your line here
);

// 3. Ayna now loves apple too.
await check(3,
  // your line here
);

// 4. Leia doesn't love watermelon anymore.
await check(4,
  // your line here
);

// 5. Every male unicorn got a shot. Give them vaccinated: true.
await check(5,
  // your line here
);

// 6. Every unicorn over 700 went on a diet and lost 10.
await check(6,
  // your line here
);

// 7. Kenny now weighs 700 and killed one more vampire. Use one command.
await check(7,
  // your line here
);

// 8. Delete every unicorn that killed fewer than 40 vampires.
await check(8,
  // your line here
);

// 9. Add a new female unicorn named Star who weighs 500.
await check(9,
  // your line here
);

await done();
