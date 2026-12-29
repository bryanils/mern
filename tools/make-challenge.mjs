// SPOILERS: this file contains every planted bug. Do not read it before you finish the challenge.
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const target = `${root}challenge/api`;

if (existsSync(target) && !process.argv.includes('--force')) {
  console.error('challenge/api already exists. To discard your fixes and start over, run:');
  console.error('  bun run challenge:reset --force');
  process.exit(1);
}

const mutations = [
  ['services/reports.ts', "import { Types } from 'mongoose';\n", ''],
  [
    'services/reports.ts',
    `    // Mongoose does not cast aggregation pipelines, so convert the id here.
    { $match: { agencyId: new Types.ObjectId(agencyId) } },`,
    '    { $match: { agencyId } },',
  ],
  [
    'services/reports.ts',
    `    // Total per account first, so each account stays a single document.
    { $set: { collectedCents: { $sum: '$payments.amountCents' } } },`,
    "    { $unwind: { path: '$payments', preserveNullAndEmptyArrays: true } },",
  ],
  ['services/reports.ts', "{ $sum: '$collectedCents' }", "{ $sum: '$payments.amountCents' }"],
  [
    'services/consumers.ts',
    'await Consumer.findOne({ _id: consumerId, agencyId }).lean()',
    'await Consumer.findById(consumerId).lean()',
  ],
  [
    'services/consumers.ts',
    '{ agencyId, phones: { $elemMatch: { type: \'mobile\', consent: true } } }',
    "{ agencyId, 'phones.type': 'mobile', 'phones.consent': true }",
  ],
  [
    'services/accounts.ts',
    `    const { dueDate, id } = decodeCursor(cursor);
    // Many accounts share a due date, so _id breaks the tie.
    filter.$or = [{ dueDate: { $gt: dueDate } }, { dueDate, _id: { $gt: id } }];`,
    `    const { dueDate } = decodeCursor(cursor);
    filter.dueDate = { $gt: dueDate };`,
  ],
  [
    'services/payments.ts',
    `message: \`Payment of \${amountCents} cents posted\` }],
        { session },
      );`,
    `message: \`Payment of \${amountCents} cents posted\` }],
      );`,
  ],
  [
    'services/payments.ts',
    `      // The filter and the decrement are one atomic operation on the current balance.
      const updated = await Account.findOneAndUpdate(
        { _id: accountId, agencyId, balanceCents: { $gte: amountCents } },
        { $inc: { balanceCents: -amountCents } },
        { session, returnDocument: 'after' },
      );
      if (!updated) throw new HttpError(409, 'Payment exceeds the balance');

      if (updated.balanceCents === 0) {`,
    `      const balanceCents = account.balanceCents - amountCents;
      if (balanceCents < 0) throw new HttpError(409, 'Payment exceeds the balance');
      await Account.updateOne({ _id: accountId, agencyId }, { $set: { balanceCents } }, { session });

      if (balanceCents === 0) {`,
  ],
  [
    'models/index.ts',
    'paymentSchema.index({ agencyId: 1, idempotencyKey: 1 }, { unique: true });',
    'paymentSchema.index({ agencyId: 1, idempotencyKey: 1 });',
  ],
  [
    'models/index.ts',
    `// Account list: equality fields first, then the sort fields.
accountSchema.index({ agencyId: 1, status: 1, dueDate: 1, _id: 1 });`,
    'accountSchema.index({ dueDate: 1, agencyId: 1, status: 1 });',
  ],
];

rmSync(target, { recursive: true, force: true });
cpSync(`${root}apps/api/src`, `${target}/src`, { recursive: true });

for (const [file, from, to] of mutations) {
  const path = `${target}/src/${file}`;
  const source = readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
  if (source.split(from).length !== 2) throw new Error(`Expected one match in ${file}:\n${from}`);
  writeFileSync(path, source.replace(from, () => to));
}
console.log('Created challenge/api. Start with challenge/TICKETS.md.');
