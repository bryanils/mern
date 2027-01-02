// Quiz 6: linking. Read read.md in this folder first.
// Replace each `// your line here`, save, then run: bun quiz6
//
// Most questions take two queries. Step 1 finds a record. Step 2 uses an
// id from that record. The early questions give you both steps. Later
// ones give you less.
//
//   Employee: { _id: 812, name: "Nayla", manager: 698 }
//   Employee: { _id: 485, name: "Leto",
//               family: { mother: "Chani", father: "Paul" } }
//   Task:     { _id: 6, name: "fix the wall", hours: 6, employee: 812 }
import { runQuiz, Employee, Task } from "../setup";

// 1. Everyone whose manager is Leto.
async function managedByLeto(): Promise<any> {
  // Step 1: find Leto.
  const leto = await Employee.findOne({
    name: "Leto",
  }).lean();

  // Step 2: find everyone whose manager is Leto's _id.
  const recs = await Employee.find({
    // your line here
  }).lean();
  return recs;
}

// 2. Siona's manager. The record itself, not a list.
async function sionasManager(): Promise<any> {
  // Step 1: find Siona.
  const siona = await Employee.findOne({
    // your line here
  }).lean();

  // Step 2: find the employee whose _id is Siona's manager.
  const rec = await Employee.findOne({
    // your line here
  }).lean();
  return rec;
}

// 3. All of Moneo's tasks.
async function moneosTasks(): Promise<any> {
  // Step 1: find Moneo.
  const moneo = await Employee.findOne({
    // your line here
  }).lean();

  // Step 2: find the tasks that have Moneo's _id.
  const recs = await Task.find({
    // your line here
  }).lean();
  return recs;
}

// 4. Everyone whose father is Paul.
async function fatherIsPaul(): Promise<any> {
  const recs = await Employee.find({
    // your line here
  }).lean();
  return recs;
}

// 5. All tasks of the people whose manager is Leto.
async function tasksOfLetosTeam(): Promise<any> {
  // Step 1: find the people. This is question 1 again.

  // Step 2: find the tasks of all those people.
  const recs = null;
  return recs;
}

// 6. Everyone who has a task of more than 10 hours.
async function hasLongTask(): Promise<any> {
  // Step 1: find the tasks. There is more than one.
  const tasks = await Task.find({
    // your line here
  }).lean();

  // Step 2: find the employees those tasks belong to. Write this query yourself.
  const recs = null;
  return recs;
}

// 7. The task "fix the wall" with its employee filled in. Only the
//    task's name and the employee's name, with no _id anywhere. One
//    record, not a list.
async function wallWithEmployee(): Promise<any> {
  const rec = await Task.findOne({
    // your line here
  }).lean();
  return rec;
}

// 8. How many hours do Duncan's tasks take together? Just the number.
async function duncansHours(): Promise<any> {
  // Step 1: write this query yourself.

  // Step 2: write this query yourself.
  const recs = null;
  return recs;
}

await runQuiz({
  managedByLeto,
  sionasManager,
  moneosTasks,
  fatherIsPaul,
  tasksOfLetosTeam,
  hasLongTask,
  wallWithEmployee,
  duncansHours,
});
