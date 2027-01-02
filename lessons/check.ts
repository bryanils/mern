// Runs a lesson and prints the results. The right answers are in answers.ts, so don't open that one.
import { inspect, isDeepStrictEqual } from 'node:util';
import mongoose, { type Model, type Types } from 'mongoose';
import { Agency } from '../apps/api/src/models';
import ports from '../ports.json';
import { loadQuestions, type Question } from './answers';

type Answer = (agencyId: Types.ObjectId) => Promise<any>;
type Name = keyof Awaited<ReturnType<typeof loadQuestions>>;

const green = (text: string) => `\x1b[32m${text}\x1b[0m`;
const red = (text: string) => `\x1b[31m${text}\x1b[0m`;

const ids = (docs: any[]) => docs.map((d) => String(d?._id)).sort();
const plain = (value: unknown) => (value === undefined ? undefined : JSON.parse(JSON.stringify(value)));
const isMongoose = (value: unknown): boolean =>
  Array.isArray(value) ? value.some(isMongoose) : value instanceof mongoose.Document;

const kind = (value: unknown) => {
  if (Array.isArray(value)) return 'a list';
  if (typeof value === 'boolean') return 'true or false';
  if (typeof value === 'number') return 'a number';
  if (typeof value === 'string') return 'a string';
  return 'one object';
};

// One value on one line. Records are shown without ids and timestamps.
const sample = (value: unknown) => {
  let shown = plain(value);
  if (shown && typeof shown === 'object' && !Array.isArray(shown)) {
    const { _id, __v, agencyId, consumerId, accountId, createdAt, updatedAt, ...rest } = shown;
    shown = typeof consumerId === 'object' ? { ...rest, consumerId } : rest;
  }
  return inspect(shown, { breakLength: Infinity, depth: 4 }).slice(0, 300);
};

// Why an answer is wrong, one line per entry, or null when it is right.
function problem(got: any, { want, exact }: Question, agencyId: Types.ObjectId): string[] | null {
  if (kind(got) !== kind(want)) return [`you returned ${kind(got)}, it should be ${kind(want)}`, `you returned: ${sample(got)}`];

  if (exact) {
    if (isDeepStrictEqual(plain(got), plain(want))) return null;
    const lacks = want && typeof want === 'object' && !Array.isArray(want) ? Object.keys(plain(want)).filter((k) => !(k in plain(got))) : [];
    if (lacks.length) return [`this field is missing: ${lacks.join(', ')}`, `yours: ${sample(got)}`];
    if (!Array.isArray(want)) return [`yours:     ${sample(got)}`, `should be: ${sample(want)}`];
    if (got.length !== want.length) return [`found ${got.length}, should be ${want.length}`, `your first: ${sample(got[0])}`];
    const at = want.findIndex((w, i) => !isDeepStrictEqual(plain(got[i]), plain(w)));
    return [
      `the values, their order or their fields are different, starting at number ${at + 1} in the list`,
      `yours:     ${sample(got[at])}`,
      `should be: ${sample(want[at])}`,
    ];
  }

  if (isDeepStrictEqual(ids(got), ids(want))) return null;
  const count = `found ${got.length}, should be ${want.length}`;
  const wanted = new Set(ids(want));
  const found = new Set(ids(got));
  const extra = got.filter((d: any) => !wanted.has(String(d?._id)));
  const missing = want.filter((d: any) => !found.has(String(d._id)));
  const otherCompany = extra.filter((d: any) => d?.agencyId && String(d.agencyId) !== String(agencyId));
  if (otherCompany.length)
    return [count, `${otherCompany.length} of these belong to the other company. Is agencyId in your filter?`, sample(otherCompany[0])];
  if (extra.length) return [count, `${extra.length} of these should not be here, like this one:`, sample(extra[0])];
  return [count, `${missing.length} are missing, like this one:`, sample(missing[0])];
}

export async function runLesson(
  answers: Partial<Record<Name, Answer>>,
  Account: Model<any>,
  Consumer: Model<any>,
  { plainObjects = false } = {},
) {
  try {
    await mongoose.connect(`mongodb://127.0.0.1:${ports.database}/fiber?replicaSet=rs0`, {
      serverSelectionTimeoutMS: 3_000,
      autoIndex: false,
    });
  } catch {
    console.error('Cannot reach MongoDB. Start it in another terminal with: bun dev');
    process.exit(1);
  }

  const agencyId = (await Agency.findOne({ name: 'Acme Recovery' }).lean())!._id;
  const questions: Record<Name, Question> = await loadQuestions(agencyId, Account, Consumer);

  // Results print last, so console.log output from the answers can't bury them.
  const lines: string[] = [];
  const names = Object.keys(answers) as Name[];
  let passed = 0;
  for (const [index, name] of names.entries()) {
    const label = `${index + 1}. ${name}`;
    const question = questions[name];
    const fail = (reasons: string[]) =>
      lines.push(red(`  FAILED  ${label}`), ...reasons.map((reason) => `          ${reason}`));
    lines.push(''); // blank line between questions

    let got: any;
    let error: Error | undefined;
    try {
      got = await answers[name]!(agencyId);
    } catch (err) {
      error = err as Error;
    }
    // Runs even after an error, because it also puts changed data back.
    const dataProblem = await question.verify?.();

    if (error) fail([error.message]);
    else if (got === null) lines.push(`  --      ${label}: returned null, so it is not started or it found nothing`);
    else if (got === undefined) fail(['your function returned nothing. Is there a return line at the end?']);
    else if (Array.isArray(question.want) && !question.want.length)
      fail(['the database has no data for this question. Restart bun dev to load it.']);
    else {
      const reasons =
        problem(got, question, agencyId) ??
        (dataProblem ? [dataProblem] : null) ??
        (plainObjects && isMongoose(got) ? ['right records, but they are Mongoose documents, not plain objects'] : null);
      if (reasons) fail(reasons);
      else {
        passed++;
        const list = Array.isArray(got);
        lines.push(
          green(`  PASSED  ${label}${list ? `: found ${got.length}` : ''}`),
          `          ${list ? 'example' : 'answer'}: ${sample(list ? got[0] : got)}`,
        );
      }
    }
  }
  console.log(`\n${'='.repeat(60)}\n  RESULTS: ${passed} of ${names.length} passed\n${'='.repeat(60)}`);
  console.log(`${lines.join('\n')}\n`);
  await mongoose.disconnect();
}
