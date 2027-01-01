// Quiz 6: linking. Read read.md in this folder first.
// Replace each `// your line here`, save, then run: bun book6
//
// Most of these take more than one line. End each one with a return.
//
//   Employee: { _id: 812, name: "Nayla", manager: 698 }
//   Employee: { _id: 485, name: "Leto",
//               family: { mother: "Chani", father: "Paul" } }
//   Task:     { _id: 6, name: "fix the wall", hours: 6, employee: 812 }
import { check, done, Employee, Task } from "../setup";

// 1. Everyone whose manager is Leto.
await check(1, async () => {
  // your line here
});

// 2. Siona's manager. The record itself, not a list.
await check(2, async () => {
  // your line here
});

// 3. All of Moneo's tasks.
await check(3, async () => {
  // your line here
});

// 4. Everyone whose father is Paul.
await check(4, async () => {
  // your line here
});

// 5. All tasks of the people whose manager is Leto.
await check(5, async () => {
  // your line here
});

// 6. Everyone who has a task of more than 10 hours.
await check(6, async () => {
  // your line here
});

// 7. The task "fix the wall" with its employee filled in. Only the
//    task's name and the employee's name, with no _id anywhere. One
//    record, not a list.
await check(7, async () => {
  // your line here
});

// 8. How many hours do Duncan's tasks take together? Just the number.
await check(8, async () => {
  // your line here
});

await done();
