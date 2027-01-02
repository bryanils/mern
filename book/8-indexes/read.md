# 8. Indexes

Say you want one topic in a thick book. You can read every page, or you can look it up in the index at the back. Mongo has the same choice.

Without an index, it reads **every record** in the collection. With 12 unicorns you won't notice. With 12 million you will.

## See what Mongo does

Put `explain` after a query, and you get a report instead of the records. `totalDocsExamined` is how many records it had to read.

```ts
const report = await Unicorn.find({ weight: { $gt: 900 } }).explain('executionStats');

report.executionStats.totalDocsExamined;
// => 12

report.executionStats.nReturned;
// => 1
```

It read 12 records to give you 1. You want those two numbers to be close.

## Make an index

Give it the field. `1` is small to large, `-1` is large to small.

```ts
await Unicorn.collection.createIndex({ vampires: 1 });

const report = await Unicorn.find({ vampires: 99 }).explain('executionStats');

report.executionStats.totalDocsExamined;
// => 1
```

In the report, `COLLSCAN` means it read the whole collection. `IXSCAN` means it used an index.

In your app, indexes are in `apps/api/src/models/index.ts`, written as `accountSchema.index({ ... })`. The part in the `{ }` is the same.

## No duplicates

A unique index doesn't let two records have the same value. The second one gets an error.

```ts
await Unicorn.collection.createIndex({ weight: 1 }, { unique: true });

await Unicorn.create({ name: 'Copy', weight: 600 }).catch((error) => error.code);
// => 11000
```

`11000` is Mongo's number for "duplicate".

Checking first and then adding isn't safe, because two requests can check at the same moment. The index is.

## More than one field

An index can have several fields, and **their order matters**. Think of a phone book, sorted by last name and then first name. It's great for "Smith, John" and for every Smith. It's useless for everyone called John.

Put the fields in this order:

1. Fields that must be **exactly** something, like `gender: 'f'`
2. Fields you **sort** by
3. Fields with a **range**, like `{ $gt: 50 }`

```ts
// For: find({ name: 'Leia' }).sort({ vampires: -1 })
await Unicorn.collection.createIndex({ name: 1, vampires: -1 });

const report = await Unicorn.find({ name: 'Leia' }).sort({ vampires: -1 }).explain('executionStats');

report.executionStats.totalDocsExamined;
// => 1
```

When the sort field is in the right place, the records come out of the index already sorted. Otherwise Mongo has to collect them all and sort them itself, and the report says `SORT`.

## Why not index everything?

Every index has to be updated each time you add or change a record, and it takes up space. Make them for the queries you actually run.

Now do the quiz: open `quiz.ts` in this folder, then run `bun quiz8`.
