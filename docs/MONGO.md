# MongoDB by example

Every query here runs on this app's data. Results marked `=>` are real output from a fresh database.

**Try them:** keep `bun run dev` running, paste any example into `apps/api/scripts/playground.ts` inside `console.log(...)`, then run `bun run play`. `agencyId` and all the models are already set up there. If an update messes up your data, restart `bun run dev` to reset it.

Jump to: [Find](#find) · [Arrays](#arrays) · [Shape results](#shape-results) · [Count](#count) · [Join](#join) · [Create](#create) · [Update](#update) · [Delete](#delete) · [Aggregate](#aggregate) · [Transactions](#transactions) · [Indexes](#indexes) · [Debugging](#debugging) · [Design](#design)

## Find

The key is the field. The value is what it must equal, or a `$` rule.

```ts
// WHERE agency_id = ? AND status = 'settled'
await Account.find({ agencyId, status: 'settled' }).lean();
// => 66 documents

// One document, or null if there is no match
await Account.findOne({ agencyId, accountNumber: 'AC-00010' }).select('accountNumber status balanceCents -_id').lean();
// => { accountNumber: 'AC-00010', status: 'active', balanceCents: 118771 }

// Not equal
await Account.find({ agencyId, status: { $ne: 'settled' } }).lean();
// => 134 documents

// Greater than $4,000. Money is stored in cents.
await Account.find({ agencyId, balanceCents: { $gt: 400_000 } }).lean();
// => 14 documents

// Date range: due in the first three days of January 2027
await Account.find({ agencyId, dueDate: { $gte: new Date('2027-01-01'), $lt: new Date('2027-01-04') } }).lean();
// => 60 documents

// Any value from a list: WHERE account_number IN (...)
await Account.find({ agencyId, accountNumber: { $in: ['AC-00001', 'AC-00002', 'AC-99999'] } }).lean();
// => 2 documents

// OR across different fields
await Account.find({ agencyId, $or: [{ status: 'settled' }, { balanceCents: { $lt: 60_000 } }] }).lean();
// => 73 documents

// Text starts with: WHERE last_name LIKE 'Ha%'
await Consumer.find({ agencyId, lastName: /^Ha/ }).lean();
// => 13 documents

// Compare two fields in the same document: nothing has been paid yet
await Account.find({ agencyId, $expr: { $eq: ['$balanceCents', '$originalCents'] } }).lean();
// => 34 documents

// The field is missing from the document
await Account.find({ agencyId, closedAt: { $exists: false } }).lean();
// => 200 documents
```

In `$expr`, `'$balanceCents'` with a dollar sign means "the value of this field". You'll see that a lot in aggregation.

`{ closedAt: null }` matches documents where the field is null **or** missing. `$exists: false` matches only missing.

## Arrays

`phones` is an array inside each consumer.

```ts
// Any phone has this number. The quotes are required.
await Consumer.find({ agencyId, 'phones.number': '555-0110' }).lean();
// => 1 document

// The FIRST phone is a mobile
await Consumer.find({ agencyId, 'phones.0.type': 'mobile' }).lean();
// => 100 documents

// Exactly two phones
await Consumer.find({ agencyId, phones: { $size: 2 } }).lean();
// => 100 documents

// ONE phone that is a landline AND has consent
await Consumer.find({ agencyId, phones: { $elemMatch: { type: 'landline', consent: true } } }).lean();
// => 50 documents
```

Without `$elemMatch`, each condition can be met by a **different** phone:

```ts
// Looks the same as the one above, but matches too many people
await Consumer.find({ agencyId, 'phones.type': 'landline', 'phones.consent': true }).lean();
// => 67 documents
```

## Shape results

```ts
// Choose fields, sort, limit. -1 is descending and 1 is ascending.
await Account.find({ agencyId, status: 'active' })
  .select('accountNumber balanceCents -_id')
  .sort({ balanceCents: -1 })
  .limit(3)
  .lean();
// => { accountNumber: 'AC-00151', balanceCents: 430350 }
//    { accountNumber: 'AC-00049', balanceCents: 430112 }
//    { accountNumber: 'AC-00100', balanceCents: 418981 }

// Sort by two fields: earliest due first, then biggest balance
await Account.find({ agencyId, status: 'delinquent' })
  .select('accountNumber balanceCents -_id')
  .sort({ dueDate: 1, balanceCents: -1 })
  .limit(3)
  .lean();
// => { accountNumber: 'AC-00020', balanceCents: 185461 }
//    { accountNumber: 'AC-00017', balanceCents: 176704 }
//    { accountNumber: 'AC-00014', balanceCents: 150447 }

// Page 3 with 10 per page. Simple, but slow on deep pages.
await Account.find({ agencyId }).sort({ accountNumber: 1 }).skip(20).limit(10).lean();
// => 10 documents

// Next page after the last one you saw. Fast at any depth.
await Account.find({ agencyId, accountNumber: { $gt: 'AC-00020' } }).sort({ accountNumber: 1 }).limit(10).lean();
// => 10 documents
```

`.lean()` returns plain objects. Leave it off when you want to change a document and call `.save()`.

## Count

```ts
await Account.countDocuments({ agencyId, status: 'delinquent' });
// => 67

// Does at least one exist? Cheaper than counting.
await Account.exists({ agencyId, status: 'delinquent' }) !== null;
// => true

// SELECT DISTINCT
await Account.distinct('status', { agencyId });
// => [ 'active', 'delinquent', 'settled' ]
```

## Join

`populate` swaps an id for the document it points to. It runs a second query.

```ts
await Account.findOne({ agencyId, accountNumber: 'AC-00004' })
  .select('accountNumber consumerId -_id')
  .populate('consumerId', 'firstName lastName -_id')
  .lean();
// => { consumerId: { firstName: 'Dev', lastName: 'Cole' }, accountNumber: 'AC-00004' }
```

The other direction, from an account to its payments, is just another query:

```ts
const account = await Account.findOne({ agencyId, accountNumber: 'AC-00004' }).lean();

await Payment.find({ accountId: account._id }).select('amountCents -_id').sort({ amountCents: 1 }).lean();
// => { amountCents: 2500 }
//    { amountCents: 5000 }
//    { amountCents: 7500 }
```

**Avoid a query inside a loop.** For 100 accounts that's 100 round trips. Fetch them all with `$in`:

```ts
const accounts = await Account.find({ agencyId }).sort({ accountNumber: 1 }).limit(100).lean();

await Payment.countDocuments({ accountId: { $in: accounts.map((a) => a._id) } });
// => 133
```

## Create

```ts
const account = await Account.findOne({ agencyId, accountNumber: 'AC-00001' }).lean();

// One
await Activity.create({ agencyId, accountId: account._id, type: 'note', message: 'Left a voicemail' });

// Many, in one round trip
const notes = await Activity.insertMany([
  { agencyId, accountId: account._id, type: 'note', message: 'Called back' },
  { agencyId, accountId: account._id, type: 'note', message: 'Asked for a payment plan' },
]);

await Activity.countDocuments({ accountId: account._id, type: 'note' });
// => 3
```

## Update

First argument: which documents. Second: what to change.

```ts
// Set fields
await Account.updateOne({ agencyId, accountNumber: 'AC-00001' }, { $set: { status: 'delinquent' } });
// => { matchedCount: 1, modifiedCount: 1 }

// Add or subtract. Safe when two requests run at once.
await Account.updateOne({ agencyId, accountNumber: 'AC-00001' }, { $inc: { balanceCents: -500 } });
// => { matchedCount: 1, modifiedCount: 1 }

// Every match
await Account.updateMany({ agencyId, status: 'active', dueDate: { $lt: new Date('2027-01-03') } }, { $set: { status: 'delinquent' } });
// => { matchedCount: 13, modifiedCount: 13 }

// Update and get the new document back
await Account.findOneAndUpdate(
  { agencyId, accountNumber: 'AC-00010' },
  { $inc: { balanceCents: -1_000 } },
  { returnDocument: 'after' },
).select('accountNumber balanceCents -_id').lean();
// => { accountNumber: 'AC-00010', balanceCents: 117771 }
```

Always look at `matchedCount` and `modifiedCount`. `matchedCount: 0` means your filter found nothing, and Mongo does **not** treat that as an error.

**Put the condition in the filter.** This only takes the money if there's enough balance, in one atomic step:

```ts
await Account.findOneAndUpdate(
  { agencyId, accountNumber: 'AC-00001', balanceCents: { $gte: 9_999_999 } },
  { $inc: { balanceCents: -9_999_999 } },
  { returnDocument: 'after' },
);
// => null
```

Updating arrays:

```ts
const who = { agencyId, 'phones.number': '555-0101' };

// Add an item
await Consumer.updateOne(who, { $push: { phones: { number: '555-9999', type: 'mobile', consent: false } } });

// Change the item that matched the filter. $ means "that one".
await Consumer.updateOne({ agencyId, 'phones.number': '555-9999' }, { $set: { 'phones.$.consent': true } });

// Remove an item
await Consumer.updateOne(who, { $pull: { phones: { type: 'landline' } } });

(await Consumer.findOne(who).lean()).phones;
// => { number: '555-0101', type: 'mobile', consent: false }
//    { number: '555-9999', type: 'mobile', consent: true }
```

Upsert, meaning update it or create it if it's missing:

```ts
await Consumer.updateOne(
  { agencyId, firstName: 'New', lastName: 'Person' },
  { $set: { phones: [] } },
  { upsert: true },
).then((r) => r.upsertedCount);
// => 1
```

## Delete

```ts
await Activity.deleteMany({ agencyId, type: 'payment' });
// => { deletedCount: 267 }
```

`deleteMany({})` deletes everything in the collection. Run the same filter with `find` or `countDocuments` first.

## Aggregate

A pipeline is a list of steps. Each step's output feeds the next. Use it for totals, grouping and joins.

```ts
// SELECT status, COUNT(*), SUM(balance_cents) GROUP BY status ORDER BY status
await Account.aggregate([
  { $match: { agencyId } },
  { $group: { _id: '$status', count: { $sum: 1 }, balance: { $sum: '$balanceCents' } } },
  { $sort: { _id: 1 } },
]);
// => { _id: 'active', count: 67, balance: 15854227 }
//    { _id: 'delinquent', count: 67, balance: 16389800 }
//    { _id: 'settled', count: 66, balance: 0 }
```

- `_id` in `$group` is what you group by. It has nothing to do with document ids.
- `{ $sum: 1 }` counts. `{ $sum: '$balanceCents' }` adds up a field.

```ts
// One total for everything: group by null
await Account.aggregate([
  { $match: { agencyId } },
  { $group: { _id: null, total: { $sum: '$balanceCents' }, biggest: { $max: '$balanceCents' } } },
  { $project: { _id: 0 } },
]);
// => { total: 32244027, biggest: 441900 }

// HAVING: a $match after the $group. Due dates with over $40,000 owed.
await Account.aggregate([
  { $match: { agencyId } },
  { $group: { _id: '$dueDate', owed: { $sum: '$balanceCents' } } },
  { $match: { owed: { $gt: 4_000_000 } } },
  { $sort: { owed: -1 } },
]);
// => { _id: 2027-01-10T00:00:00.000Z, owed: 4819107 }
//    { _id: 2027-01-05T00:00:00.000Z, owed: 4613973 }

// Who owes the most? Group, sort, limit, then join the names.
await Account.aggregate([
  { $match: { agencyId } },
  { $group: { _id: '$consumerId', owed: { $sum: '$balanceCents' } } },
  { $sort: { owed: -1 } },
  { $limit: 3 },
  { $lookup: { from: 'consumers', localField: '_id', foreignField: '_id', as: 'consumer' } },
  { $unwind: '$consumer' },
  { $project: { _id: 0, name: { $concat: ['$consumer.firstName', ' ', '$consumer.lastName'] }, owed: 1 } },
]);
// => { owed: 852124, name: 'Ana Kim' }
//    { owed: 829862, name: 'Dev Haddad' }
//    { owed: 812348, name: 'Ana Brooks' }

// How many phones of each type have consent? $unwind makes one document per phone.
await Consumer.aggregate([
  { $match: { agencyId } },
  { $unwind: '$phones' },
  { $match: { 'phones.consent': true } },
  { $group: { _id: '$phones.type', count: { $sum: 1 } } },
  { $sort: { _id: 1 } },
]);
// => { _id: 'landline', count: 50 }
//    { _id: 'mobile', count: 34 }

// Sort accounts into ranges
await Account.aggregate([
  { $match: { agencyId, status: { $ne: 'settled' } } },
  { $bucket: { groupBy: '$balanceCents', boundaries: [0, 100_000, 300_000, 1_000_000], output: { count: { $sum: 1 } } } },
]);
// => { _id: 0, count: 20 }
//    { _id: 100000, count: 66 }
//    { _id: 300000, count: 48 }
```

Three things that bite people:

1. **Aggregation doesn't convert types.** `find({ agencyId: 'some string' })` works because Mongoose turns the string into an ObjectId. `aggregate` doesn't, so you get nothing back. Use `new Types.ObjectId(id)`.
2. **`$unwind` multiplies documents.** An account with three payments becomes three documents, each with the full balance. Total before you unwind.
3. **`$lookup` uses the collection name** (`'consumers'`), not the model name (`'Consumer'`).

## Transactions

Use one when several documents must all change, or none.

```ts
const account = await Account.findOne({ agencyId, accountNumber: 'AC-00001' }).lean();

await mongoose.connection.transaction(async (session) => {
  await Account.updateOne({ _id: account._id }, { $inc: { balanceCents: -500 } }, { session });
  // create() needs an array when you pass options
  await Activity.create([{ agencyId, accountId: account._id, type: 'note', message: 'Paid $5' }], { session });
});
```

- Pass `session` to **every** call. If you forget one, it still happens when the rest is rolled back.
- Read inside the transaction if you'll write based on what you read.
- The function can run more than once, so never send an email or charge a card inside it.
- One document changing by itself is already atomic, so it needs no transaction.
- They need a replica set. Atlas and this project's local database both have one.

## Indexes

Without a useful index, Mongo reads every document. `explain` shows you:

```ts
// No index starts with originalCents
await Account.find({ originalCents: 50_000 }).explain('executionStats').then(stats);
// => { returned: 2, keys: 0, docs: 400, stages: 'COLLSCAN' }

// Uses the unique index on agencyId + accountNumber
await Account.find({ agencyId, accountNumber: 'AC-00010' }).explain('executionStats').then(stats);
// => { returned: 1, keys: 1, docs: 1, stages: 'IXSCAN > FETCH' }
```

`stats` is a small helper in the playground that prints the useful parts:

- `returned`: documents you got
- `keys` and `docs`: index entries and documents it read. You want these close to `returned`.
- `COLLSCAN`: it read the whole collection
- `SORT`: it sorted in memory because no index gave the order

**Field order matters.** Put fields you match exactly first, then sort fields, then ranges:

```ts
// For: find({ agencyId, status }).sort({ dueDate: 1 })
accountSchema.index({ agencyId: 1, status: 1, dueDate: 1 });
```

That also helps a query on `agencyId` alone, but not one on `status` alone. Think of a phone book: sorted by last name, then first name, it's useless for finding everyone called Ana.

`{ unique: true }` blocks duplicates, even when two requests arrive together. The loser gets error code `11000`. Checking first and then inserting can't promise that.

## Debugging

| What you see | Look for |
|---|---|
| A log full of `Query { ... }` | missing `await` |
| Empty array, no error | misspelled field, wrong type, or wrong database |
| `find` works but `aggregate` returns nothing | a string id where an ObjectId is needed |
| Totals too high | `$unwind` or `$lookup` before `$group` |
| Update ran but nothing changed | `matchedCount: 0`, or a field that isn't in the schema |
| You got the old values back | missing `returnDocument: 'after'` |
| Numbers wrong only under load | read, change in Node, then save. Use `$inc` |
| Half the changes were saved | missing `session` in a transaction |
| `E11000 duplicate key` | a unique index did its job. Handle it |
| `Cast to ObjectId failed` | a bad id reached the query. Validate it first |
| Fast locally, slow in production | run `explain` and compare `keys` with `returned` |

See every query Mongoose sends:

```ts
mongoose.set('debug', true);
```

Empty results? Remove filters one at a time until documents appear. The last one you removed is the problem. For a pipeline, run only the first stage, then add them back one by one.

## Design

**Put it inside the document** when it's small, has a limit, and you always read it together. Example: a consumer's phones.

**Give it its own collection** when it keeps growing or you query it alone. Example: payments. A document can't be larger than 16 MB.

A schema lives in your Node code. Mongo itself doesn't check it, so old documents may not match today's schema.

### Atlas or DocumentDB

**Atlas** is real MongoDB, hosted by MongoDB, and can run on AWS. **DocumentDB** is AWS's own database that accepts most Mongo commands. Before engine version 8.0.2, DocumentDB needs `retryWrites=false` and lacks some `$lookup` features ([AWS's list](https://docs.aws.amazon.com/documentdb/latest/devguide/functional-differences.html)). Clerkie's post doesn't say which they use, so ask.
