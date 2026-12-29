// Checks lesson answers by filtering the same data in plain JavaScript.
import { inspect, isDeepStrictEqual } from 'node:util';
import mongoose, { type Model, type Types } from 'mongoose';
import { Agency } from '../apps/api/src/models';

type Answer = (agencyId: Types.ObjectId) => Promise<any>;
type Name = 'delinquent' | 'midBalance' | 'topThree' | 'byPhone';

const ids = (docs: any[]) => docs.map((d) => String(d?._id)).sort();
const plain = (value: unknown) => JSON.parse(JSON.stringify(value));

export async function runLesson(answers: Record<Name, Answer>, Account: Model<any>, Consumer: Model<any>) {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27018/fiber?replicaSet=rs0', {
      serverSelectionTimeoutMS: 3_000,
      autoIndex: false,
    });
  } catch {
    console.error('Cannot reach MongoDB. Start it in another terminal with: bun run dev');
    process.exit(1);
  }

  const agencyId = (await Agency.findOne({ name: 'Acme Recovery' }).lean())!._id;
  const mine = (doc: any) => String(doc.agencyId) === String(agencyId);
  const accounts = (await Account.find().lean()).filter(mine);
  const consumers = (await Consumer.find().lean()).filter(mine);

  const expected: Record<Name, any[]> = {
    delinquent: accounts.filter((a) => a.status === 'delinquent'),
    midBalance: accounts.filter(
      (a) => a.status !== 'settled' && a.balanceCents >= 100_000 && a.balanceCents <= 200_000,
    ),
    topThree: accounts
      .sort((a, b) => b.balanceCents - a.balanceCents)
      .slice(0, 3)
      .map(({ accountNumber, balanceCents }) => ({ accountNumber, balanceCents })),
    byPhone: consumers.filter((c) => c.phones.some((p: any) => p.number === '555-0203')),
  };

  // Results print last, so console.log output from the answers can't bury them.
  const green = (text: string) => `\x1b[32m${text}\x1b[0m`;
  const red = (text: string) => `\x1b[31m${text}\x1b[0m`;
  const lines: string[] = [];
  // One record on one line, without ids and timestamps.
  const sample = (doc: any) => {
    const { _id, __v, agencyId: _a, consumerId, createdAt, updatedAt, ...rest } = plain(doc);
    return inspect(rest, { breakLength: Infinity, depth: 4 });
  };
  const why = (got: any[], want: any[]) => {
    const wanted = new Set(ids(want));
    const found = new Set(ids(got));
    const extra = got.filter((d) => !wanted.has(String(d._id)));
    const missing = want.filter((d) => !found.has(String(d._id)));
    const otherCompany = extra.filter((d) => d.agencyId && !mine(d));
    if (otherCompany.length)
      return [`${otherCompany.length} of these belong to the other company. Is agencyId in your filter?`, otherCompany[0]];
    if (extra.length) return [`${extra.length} of these should not be here, like this one:`, extra[0]];
    return [`${missing.length} are missing, like this one:`, missing[0]];
  };
  let passed = 0;
  let number = 0;
  for (const name of Object.keys(expected) as Name[]) {
    const label = `${++number}. ${name}`;
    const want = expected[name];
    try {
      const got = await answers[name](agencyId);
      if (got === null) lines.push(`  --      ${label}: not started (it still returns null)`);
      else if (got === undefined) {
        lines.push(red(`  FAILED  ${label}: your function returned nothing`));
        lines.push('          why: there is no return line. Add one at the end, such as: return recs;');
      } else if (!Array.isArray(got)) {
        lines.push(red(`  FAILED  ${label}: your function did not return a list`));
        lines.push(`          you returned: ${inspect(plain(got), { breakLength: Infinity, depth: 2 }).slice(0, 300)}`);
      }
      else if (name === 'topThree' ? isDeepStrictEqual(plain(got), plain(want)) : isDeepStrictEqual(ids(got), ids(want))) {
        passed++;
        lines.push(green(`  PASSED  ${label}: found ${got.length}`), `          example: ${sample(got[0])}`);
      } else {
        lines.push(red(`  FAILED  ${label}: found ${got.length}, should be ${want.length}`));
        if (name === 'topThree') {
          lines.push('          why: the accounts, their order or their fields are different');
          lines.push(`          your first:   ${got.length ? inspect(plain(got[0]), { breakLength: Infinity }) : 'nothing'}`);
          lines.push(`          should be:    ${sample(want[0])}`);
        } else {
          const [reason, doc] = why(got, want);
          lines.push(`          why: ${reason}`, `          ${sample(doc)}`);
          lines.push(`          your first record: ${got.length ? sample(got[0]) : 'none, you got an empty list'}`);
        }
      }
    } catch (err) {
      lines.push(red(`  FAILED  ${label}: ${(err as Error).message}`));
    }
  }
  console.log(`\n${'='.repeat(60)}\n  RESULTS: ${passed} of ${number} passed\n${'='.repeat(60)}`);
  console.log(`${lines.join('\n')}\n`);
  await mongoose.disconnect();
}
