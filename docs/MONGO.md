# MongoDB by example

Every query here runs on this app's data. Results marked `=>` are real output from a fresh database.

**Try them:** keep `bun dev` running, paste any example into `apps/api/scripts/playground.ts` inside `console.log(...)`, then run `bun play`. `agencyId` and all the models are already set up there. If an update messes up your data, restart `bun dev` to reset it.

Jump to: [Find](#find) · [Arrays](#arrays) · [Shape results](#shape-results) · [Count](#count) · [Work with results](#work-with-results) · [Join](#join) · [Create](#create) · [Update](#update) · [Delete](#delete) · [Aggregate](#aggregate) · [Transactions](#transactions) · [Indexes](#indexes) · [Debugging](#debugging) · [Design](#design)

## Find

*Practice: lessons 1, 1b, 2, 4 and 9, quiz 1.*

The key is the field. The value is what it must equal, or a `$` rule.

```ts
// WHERE agency_id = ? AND status = 'settled'
await Account.find({ agencyId, status: 'settled' }).lean();
// => 66 documents

// Several fields in one filter: every one must be true. WHERE ... AND ... AND ...
await Account.find({ agencyId, status: 'active', balanceCents: { $lt: 100_000 } }).lean();
// => 11 documents

// One document, or null if there is no match
await Account.findOne({ agencyId, accountNumber: 'AC-00010' }).select('accountNumber status balanceCents -_id').lean();
// => { accountNumber: 'AC-00010', status: 'active', balanceCents: 118771 }

// Not equal
await Account.find({ agencyId, status: { $ne: 'settled' } }).lean();
// => 134 documents

// Greater than $4,000. Money is stored in cents.
await Account.find({ agencyId, balanceCents: { $gt: 400_000 } }).lean();
// => 14 documents

// Two rules on one field go inside the same { }
await Account.find({ agencyId, balanceCents: { $gte: 300_000, $lte: 350_000 } }).lean();
// => 19 documents

// Date range: due in the first three days of January 2027. To include all of the last day, stop before the next one.
await Account.find({ agencyId, dueDate: { $gte: new Date('2027-01-01'), $lt: new Date('2027-01-04') } }).lean();
// => 60 documents

// Any value from a list: WHERE account_number IN (...)
await Account.find({ agencyId, accountNumber: { $in: ['AC-00001', 'AC-00002', 'AC-99999'] } }).lean();
// => 2 documents

// None of the values in a list: WHERE status NOT IN (...)
await Account.find({ agencyId, status: { $nin: ['settled', 'active'] } }).lean();
// => 67 documents

// OR across different fields
await Account.find({ agencyId, $or: [{ status: 'settled' }, { balanceCents: { $lt: 60_000 } }] }).lean();
// => 73 documents

// OR on one field, plus a condition that always applies: active, and due either before January 2 or from January 10 on
await Account.find({
  agencyId,
  status: 'active',
  $or: [{ dueDate: { $lt: new Date('2027-01-02') } }, { dueDate: { $gte: new Date('2027-01-10') } }],
}).lean();
// => 14 documents

// Text starts with: WHERE last_name LIKE 'Ha%'
await Consumer.find({ agencyId, lastName: /^Ha/ }).lean();
// => 3 documents

// Text contains: WHERE last_name LIKE '%ar%'
await Consumer.find({ agencyId, lastName: /ar/ }).lean();
// => 6 documents

// Text does not match a pattern. $ne only works on a whole value, so a pattern needs $not.
await Consumer.find({ agencyId, lastName: { $not: /^Ha/ } }).lean();
// => 97 documents

// Compare two fields in the same document: nothing has been paid yet
await Account.find({ agencyId, $expr: { $eq: ['$balanceCents', '$originalCents'] } }).lean();
// => 34 documents

// The same kind of comparison next to normal conditions: active, and something has been paid
await Account.find({ agencyId, status: 'active', $expr: { $lt: ['$balanceCents', '$originalCents'] } }).lean();
// => 50 documents

// The field is missing from the document
await Account.find({ agencyId, closedAt: { $exists: false } }).lean();
// => 200 documents
```

| Rule | Means |
|---|---|
| `$gt` | more than |
| `$gte` | this much or more |
| `$lt` | less than |
| `$lte` | this much or less |

**Don't write the same field twice.** In `{ balanceCents: { $gte: 1 }, balanceCents: { $lte: 5 } }`, JavaScript keeps only the last one and the first rule is gone. Put both rules in one `{ }`.

`$ne` and `$nin` also match documents that don't have the field. To leave those out, add `$exists: true`:

```ts
// The middle name is not Rose. People with no middle name are included.
await Consumer.find({ agencyId, middleName: { $ne: 'Rose' } }).lean();
// => 89 documents

// Has a middle name, and it is not Rose
await Consumer.find({ agencyId, middleName: { $exists: true, $ne: 'Rose' } }).lean();
// => 23 documents
```

In `$expr`, `'$balanceCents'` with a dollar sign means "the value of this field". You'll see that a lot in aggregation.

`{ closedAt: null }` matches documents where the field is null **or** missing. `$exists: false` matches only missing.

## Arrays

*Practice: lessons 2b, 4 and 9, quizzes 2 and 3.*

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

### Saying "not" about an array

First decide which one you mean: **none** of the items, or **at least one** item.

| You want | Write |
|---|---|
| No item has this value | `'list.field': { $ne: value }` |
| No item has any of these values | `'list.field': { $nin: [a, b] }` |
| No item has the field at all | `'list.field': { $exists: false }` |
| At least one item has the value `false` | `'list.field': false` |
| At least one item follows a "not" rule | `list: { $elemMatch: { field: rule } }` |

With a dot, `$ne`, `$nin` and `$exists: false` check every item. One bad item and the whole document is out. Inside `$elemMatch`, the same rules check one item at a time, and one good item is enough.

```ts
// NONE of the phones have this number
await Consumer.find({ agencyId, 'phones.number': { $ne: '555-0142' } }).lean();
// => 99 documents

// NONE of the phones have either number
await Consumer.find({ agencyId, 'phones.number': { $nin: ['555-0101', '555-0102'] } }).lean();
// => 98 documents

// AT LEAST ONE phone has a different number. Everyone's landline does, so this matches everyone.
await Consumer.find({ agencyId, phones: { $elemMatch: { number: { $ne: '555-0142' } } } }).lean();
// => 100 documents

// NONE of the phones have an extension field
await Consumer.find({ agencyId, 'phones.extension': { $exists: false } }).lean();
// => 100 documents

// ONE phone that is a mobile AND has no consent field
await Consumer.find({ agencyId, phones: { $elemMatch: { type: 'mobile', consent: { $exists: false } } } }).lean();
// => 33 documents
```

`consent` can be `true`, `false` or missing. Missing is not `false`:

| Rule | `true` | `false` | missing |
|---|---|---|---|
| `false` | no | yes | no |
| `{ $ne: true }` | no | yes | yes |
| `{ $ne: false }` | yes | no | yes |
| `{ $exists: false }` | no | no | yes |

## Shape results

*Practice: lessons 1, 2, 3 and 9, quiz 4.*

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

// The one document at the top of a sort, not in a list
await Account.findOne({ agencyId, status: 'delinquent' })
  .sort({ balanceCents: 1 })
  .select('accountNumber balanceCents -_id')
  .lean();
// => { accountNumber: 'AC-00104', balanceCents: 50657 }

// Page 3 with 10 per page. Skip the first two pages. Simple, but slow on deep pages.
await Account.find({ agencyId }).sort({ accountNumber: 1 }).skip(20).limit(10).lean();
// => 10 documents

// Next page after the last one you saw. Fast at any depth.
await Account.find({ agencyId, accountNumber: { $gt: 'AC-00020' } }).sort({ accountNumber: 1 }).limit(10).lean();
// => 10 documents
```

`.lean()` returns plain objects. Leave it off when you want to change a document and call `.save()`.

## Count

*Practice: lesson 3, quiz 4.*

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

## Work with results

*Practice: lessons 3, 4 and 5b.*

`find` gives you a normal JavaScript array, so the rest is normal JavaScript. Put `await` first and store the result, then work on it.

```ts
const people = await Consumer.find({ agencyId, lastName: 'Haddad' }).sort({ firstName: 1 }).lean();

// map: turn each record into something else
people.map((p) => `${p.firstName} ${p.lastName}`);
// => [ 'Bianca Haddad', 'Grace Haddad', 'Marcus Haddad' ]

// filter: KEEP the records where this is true. It makes a new list and leaves the old one alone.
people.filter((p) => p.firstName.startsWith('G')).map((p) => p.firstName);
// => [ 'Grace' ]
```

```ts
const accounts = await Account.find({ agencyId, status: 'active' }).select('balanceCents -_id').lean();

// reduce: add up a list. sum starts at 0 and grows with each record.
const total = accounts.reduce((sum, a) => sum + a.balanceCents, 0);

total;
// => 15854227

// Average, rounded to the nearest cent
Math.round(total / accounts.length);
// => 236630
```

- Don't forget the `0` at the end of `reduce`. Without it, `sum` starts as the first record, which is an object and not a number.
- To sort by last name and then first name, let Mongo do it: `.sort({ lastName: 1, firstName: 1 })`. `map` keeps that order.
- `.sort()` on an array of strings goes from A to Z.

## Join

*Practice: lessons 5 and 5b, quiz 6.*

`populate` fetches the records linked to the one you start from, and puts them inside it.

**The word in quotes must be a link in the schema of the collection you start from.** These are all of them:

| You start from | You write | You get, inside it |
|---|---|---|
| `Consumer` | `.populate('accounts')` | that person's accounts, a list |
| `Account` | `.populate('consumerId')` | the person who owns it |
| `Account` | `.populate('payments')` | its payments, a list |
| `Payment` | `.populate('accountId')` | the account it was paid on |

All of them also have `agencyId`. Any other word gives the error `Cannot populate path ... because it is not in your schema`.

Start from a person and get their accounts:

```ts
const person = await Consumer.findOne({ agencyId, firstName: 'Priya', lastName: 'Kim' })
  .populate<{ accounts: AccountDoc[] }>('accounts')
  .lean();

person!.accounts.map((a) => a.accountNumber);
// => [ 'AC-00004', 'AC-00104' ]
```

You still get a person. The accounts are inside, in `person.accounts`.

`<{ accounts: AccountDoc[] }>` is only for TypeScript. It says: after this, there is an `accounts` field, and it's a list of accounts. TypeScript can't work that out from the word in quotes. `AccountDoc`, `ConsumerDoc` and `PaymentDoc` come from `apps/api/src/models`.

Start from an account and get its person. The second part picks the fields, like `select`:

```ts
await Account.findOne({ agencyId, accountNumber: 'AC-00004' })
  .select('accountNumber consumerId -_id')
  .populate('consumerId', 'firstName lastName -_id')
  .lean();
// => { consumerId: { firstName: 'Priya', lastName: 'Kim' }, accountNumber: 'AC-00004' }
```

How does it know where to look? The links are written in `apps/api/src/models/index.ts`:

```ts
// On the account. The id is stored, and ref names the collection it belongs to.
consumerId: { type: ObjectId, ref: 'Consumer', required: true }

// On the consumer. Nothing is stored. It says: the Accounts whose consumerId is my _id.
consumerSchema.virtual('accounts', { ref: 'Account', localField: '_id', foreignField: 'consumerId' });
```

When you start from several people, each one has their own list. `flatMap` joins them into one:

```ts
const haddads = await Consumer.find({ agencyId, lastName: 'Haddad' }).populate<{ accounts: AccountDoc[] }>('accounts').lean();

haddads.flatMap((c) => c.accounts).length;
// => 6
```

You can also do it yourself in two queries. Get the first document, then use the id stored in it:

```ts
// From an account to the person who owns it
const account = await Account.findOne({ agencyId, accountNumber: 'AC-00004' }).lean();

await Consumer.findOne({ agencyId, _id: account.consumerId }).select('firstName lastName -_id').lean();
// => { firstName: 'Priya', lastName: 'Kim' }
```

```ts
// From a person to the accounts they own
const person = await Consumer.findOne({ agencyId, firstName: 'Priya', lastName: 'Kim' }).lean();

await Account.find({ agencyId, consumerId: person._id }).select('accountNumber -_id').sort({ accountNumber: 1 }).lean();
// => { accountNumber: 'AC-00004' }
//    { accountNumber: 'AC-00104' }
```

From an account to its payments works the same way:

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

### Filter by something in the other collection

An account stores only the consumer's id, not the name. Asking the account for the name finds nothing, with no error:

```ts
await Account.find({ agencyId, 'consumerId.lastName': 'Haddad' }).lean();
// => 0 documents
```

`populate('consumerId')` doesn't help, because it runs after the accounts have been picked. Start from the collection that has the field, collect the ids, then use `$in`:

```ts
// Accounts that belong to anyone named Haddad
const haddadIds = await Consumer.distinct('_id', { agencyId, lastName: 'Haddad' });

await Account.find({ agencyId, consumerId: { $in: haddadIds } }).lean();
// => 6 documents

// Accounts that have had a payment of exactly $75
const paidIds = await Payment.distinct('accountId', { agencyId, amountCents: 7_500 });

await Account.find({ agencyId, _id: { $in: paidIds } }).lean();
// => 34 documents
```

Conditions on the account go in the second query, next to the `$in`.

### Change the shape of joined results

These start from accounts. After `populate('consumerId')`, `consumerId` is the whole person. Use `map` to build the object you want:

```ts
const smallest = await Account.find({ agencyId, status: 'active' })
  .sort({ balanceCents: 1 })
  .limit(2)
  .populate('consumerId', 'firstName lastName')
  .lean();

smallest.map((a) => ({ owner: a.consumerId.firstName, owes: a.balanceCents }));
// => { owner: 'Marcus', owes: 38869 }
//    { owner: 'Ana', owes: 50000 }
```

## Create

*Practice: lesson 6, quiz 5.*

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

*Practice: lessons 3, 6 and 8, quiz 5.*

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

Or load it, change it in JavaScript, and save it. Leave off `.lean()`, because a plain object has no `.save()`:

```ts
const account = await Account.findOne({ agencyId, accountNumber: 'AC-00010' });
account.balanceCents -= 1_000;
await account.save();

account.balanceCents;
// => 117771
```

If two requests do this at the same moment, one change can be lost. `$inc` doesn't have that problem.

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

Remove a field completely:

```ts
const grace = { agencyId, 'phones.number': '555-0106' };
await Consumer.updateOne(grace, { $unset: { middleName: '' } });

'middleName' in (await Consumer.findOne(grace).lean());
// => false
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

*Practice: lesson 6, quiz 5.*

```ts
await Activity.deleteMany({ agencyId, type: 'payment' });
// => { deletedCount: 267 }
```

`deleteOne` takes the same filter and deletes at most one.

`deleteMany({})` deletes everything in the collection. Run the same filter with `find` or `countDocuments` first.

## Aggregate

*Practice: lessons 7 and 8, quiz 7.*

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
- `$avg`, `$min` and `$max` work the same way: `{ $avg: '$balanceCents' }`.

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
// => { owed: 852124, name: 'Elena Kim' }
//    { owed: 829862, name: 'Kurt Bennett' }
//    { owed: 812348, name: 'Bianca Haddad' }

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

*Practice: lesson 6.*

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

*Practice: lessons 8 and 9, quiz 8.*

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

Without the helper, the same numbers are in the report itself:

```ts
const report = await Account.find({ agencyId, accountNumber: 'AC-00020' }).explain('executionStats');

report.executionStats.totalDocsExamined;
// => 1
```

`stats` shows:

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

```ts
const { _id, ...copy } = await Account.findOne({ agencyId, accountNumber: 'AC-00020' }).lean();

try {
  await Account.create(copy);
} catch (error) {
  error.code;
  // => 11000
}
```

## Debugging

*Practice: lesson 8.*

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

Check an id before you use it:

```ts
mongoose.isValidObjectId('not-an-id');
// => false
```

See every query Mongoose sends:

```ts
mongoose.set('debug', true);
```

Empty results? Remove filters one at a time until documents appear. The last one you removed is the problem. For a pipeline, run only the first stage, then add them back one by one.

## Design

*Practice: lesson 9.*

**Put it inside the document** when it's small, has a limit, and you always read it together. Example: a consumer's phones.

**Give it its own collection** when it keeps growing or you query it alone. Example: payments. A document can't be larger than 16 MB.

A schema lives in your Node code. Mongo itself doesn't check it, so old documents may not match today's schema.

### Atlas or DocumentDB

**Atlas** is real MongoDB, hosted by MongoDB, and can run on AWS. **DocumentDB** is AWS's own database that accepts most Mongo commands. Before engine version 8.0.2, DocumentDB needs `retryWrites=false` and lacks some `$lookup` features ([AWS's list](https://docs.aws.amazon.com/documentdb/latest/devguide/functional-differences.html)). Clerkie's post doesn't say which they use, so ask.
