// Setup for the book lessons: connects, loads the data and checks answers. You don't need to read this.
import { readFileSync } from 'node:fs';
import { basename, dirname } from 'node:path';
import { inspect, isDeepStrictEqual } from 'node:util';
import mongoose, { Schema, model } from 'mongoose';
import ports from '../ports.json';
import { answers, type Answer } from './answers';
import * as data from './data';
import type { Row } from './data';

// strict: false stores whatever you send, like MongoDB itself does.
const options = { strict: false, versionKey: false } as const;
const list = { default: undefined };
export const Unicorn = model<any>(
  'Unicorn',
  new Schema({ name: String, weight: Number, gender: String, vampires: Number, loves: { type: [String], ...list } }, options),
);
export const Order = model<any>('Order', new Schema({ name: String, items: { type: [Schema.Types.Mixed], ...list } }, options));
export const Survey = model<any>('Survey', new Schema({ name: String, results: { type: [Schema.Types.Mixed], ...list } }, options));
export const Employee = model<any>(
  'Employee',
  new Schema({ _id: Number, name: String, manager: { type: Number, ref: 'Employee' } }, options),
);
export const Task = model<any>(
  'Task',
  new Schema({ _id: Number, name: String, hours: Number, employee: { type: Number, ref: 'Employee' } }, options),
);

try {
  // Its own database, so nothing here touches the app's data.
  await mongoose.connect(`mongodb://127.0.0.1:${ports.database}/book?replicaSet=rs0`, {
    serverSelectionTimeoutMS: 3_000,
    autoIndex: false,
  });
} catch {
  console.error('The database is not running. Start it in another terminal with: bun dev');
  process.exit(1);
}

const all = [
  [Unicorn, data.unicorns],
  [Order, data.orders],
  [Survey, data.surveys],
  [Employee, data.employees],
  [Task, data.tasks],
] as const;

export async function reset() {
  for (const [Model, rows] of all) {
    await Model.createCollection();
    await Model.collection.dropIndexes();
    await Model.collection.deleteMany({});
    await Model.collection.insertMany(structuredClone(rows) as any[]);
  }
}
await reset();

const file = process.argv[1] ?? '';
const lesson = basename(dirname(file));
// True while a question is still the way it was handed out. Comments don't count.
const source = file.endsWith('.ts') ? readFileSync(file, 'utf8') : '';
const isBlank = (name: string) => {
  const body = (source.split(`async function ${name}(`)[1] ?? '').split('\n}')[0]!;
  const code = body.replace(/\/\/.*$/gm, '').replace(/\s/g, '');
  return /=(null|await\w+(\.collection)?(\.(find|findOne|aggregate|createIndex|lean)\((\{\}|\[\])?\))*);(console\.log\(.*\);)?return/.test(code);
};

const color = (code: number, text: string) => `\x1b[${code}m${text}\x1b[0m`;
const plain = (value: unknown): any => (value === undefined ? undefined : JSON.parse(JSON.stringify(value)));
const show = (value: unknown) => inspect(value, { breakLength: Infinity, compact: true, depth: 5 });
// Ids made by Mongo are noise. The employees' and tasks' own number ids are kept.
const noId = (row: any) => {
  if (!row || typeof row !== 'object' || typeof row._id !== 'string' || row._id.length !== 24) return row;
  const { _id, ...rest } = row;
  return rest;
};
const sorted = (value: any) => (Array.isArray(value) ? value.toSorted((a, b) => (show(a) < show(b) ? -1 : 1)) : value);
const namesOf = (rows: Row[]) => rows.map((r) => r?.name ?? show(r)).join(', ') || 'nobody';

// What is wrong, one line per entry. An empty list means it is right.
async function problems(got: any, answer: Answer): Promise<string[]> {
  if ('records' in answer) {
    if (!Array.isArray(got)) return [`this should be a list, you returned: ${show(got)}`];
    const names = answer.records.map((r) => r.name);
    const extra = got.filter((r) => !names.includes(r?.name));
    const missing = answer.records.filter((r) => !got.some((g: Row) => g?.name === r.name));
    return [
      ...(extra.length ? [`should NOT be here (${extra.length}), for example: ${show(noId(extra[0]))}`] : []),
      ...(missing.length ? [`missing (${missing.length}), for example: ${show(missing[0])}`] : []),
    ];
  }

  if ('exact' in answer) {
    const want = answer.exact;
    // One whole record is compared without the id Mongo gave it.
    const mine = Array.isArray(got) ? got : noId(got);
    const same = answer.anyOrder ? isDeepStrictEqual(sorted(mine), sorted(want)) : isDeepStrictEqual(mine, want);
    if (same) return [];
    if (Array.isArray(want) && !Array.isArray(mine)) return ['this should be a list'];
    if (!Array.isArray(want) && Array.isArray(mine)) return [`this should be ${typeof want === 'number' ? 'a number' : 'one record'}, not a list`];
    if (!Array.isArray(want)) return ['that is not the right value'];
    if (mine.length !== want.length) return [`you have ${mine.length} in the list, there should be ${want.length}`];
    if (isDeepStrictEqual(sorted(mine), sorted(want))) return ['the right ones, in the wrong order'];
    const keys = (row: unknown) => (row && typeof row === 'object' ? Object.keys(row).sort().join(', ') : '');
    if (keys(mine[0]) !== keys(want[0])) return [`each one should have only these fields: ${keys(want[0])}`];
    return ['some of the values are wrong'];
  }

  if ('after' in answer) {
    const now: Row[] = plain(await Unicorn.find().lean()).map(noId);
    const lines: string[] = [];
    for (const want of answer.after) {
      const mine = now.find((u) => u.name === want.name);
      if (!mine) lines.push(`${want.name} should be in the database, and isn't`);
      else if (!isDeepStrictEqual(mine, want)) lines.push(`this one is wrong now: ${show(mine)}`);
    }
    for (const u of now) if (!answer.after.some((w) => w.name === u.name)) lines.push(`this should not be in the database: ${show(u)}`);
    return lines.length > 3 ? [...lines.slice(0, 3), `and ${lines.length - 3} more`] : lines;
  }

  const { query, sort, unique } = answer.index;
  const indexes: Row[] = await Unicorn.collection.indexes();
  if (unique && !indexes.some((i) => i.unique && isDeepStrictEqual(Object.keys(i.key), Object.keys(query))))
    return ['two unicorns could still have the same name'];
  const plan: any = await Unicorn.collection.find(query).sort(sort ?? {}).explain('executionStats');
  const stages = JSON.stringify(plan.queryPlanner.winningPlan);
  const { totalDocsExamined: read, nReturned: returned } = plan.executionStats;
  // A unique index shows up as EXPRESS_IXSCAN.
  if (!stages.includes('IXSCAN')) return [`the query still reads the whole collection: ${read} documents`];
  if (stages.includes('"SORT"')) return ['the query uses your index, but Mongo still has to sort the results itself'];
  if (read > returned) return [`the query reads ${read} documents to return ${returned}. Your index can do better`];
  return [];
}

export async function runQuiz(questions: Record<string, () => Promise<any>>) {
  // Results print last, so console.log output from the answers can't bury them.
  const lines: string[] = [];
  const names = Object.keys(questions);
  let passed = 0;
  for (const [index, name] of names.entries()) {
    const number = index + 1;
    const label = `${number}. ${name}`;
    const want = answers[lesson]?.[number];
    if (!want) throw new Error(`there is no question ${number} in ${lesson}`);
    lines.push(''); // blank line between questions
    try {
      const returned = await questions[name]!();
      if (isBlank(name)) throw new Error('blank');
      const got = plain(returned);
      const wrong = got === undefined ? ['your function returned nothing. Is there a return line at the end?'] : await problems(got, want);
      if (!wrong.length) passed++;
      lines.push(wrong.length ? color(31, `  FAILED  ${label}`) : color(32, `  PASSED  ${label}`));
      const found = 'records' in want && Array.isArray(got) ? namesOf(got) : 'exact' in want ? show(Array.isArray(got) ? got.map(noId) : noId(got)) : '';
      if (found) lines.push(`          you got: ${found.slice(0, 400)}`);
      for (const line of wrong) lines.push(`          ${line}`);
    } catch (err) {
      if (isBlank(name)) lines.push(color(90, `  --      ${label}: not started`));
      else lines.push(color(31, `  FAILED  ${label}`), `          ${(err as Error).message}`);
    } finally {
      await reset();
    }
  }
  console.log(`\n${'='.repeat(60)}\n  RESULTS: ${passed} of ${names.length} passed\n${'='.repeat(60)}`);
  console.log(`${lines.join('\n')}\n`);
  await mongoose.disconnect();
}
