# 7. Totals

`find` gives you records. When you want **totals, averages or counts per group**, you use `aggregate`.

`aggregate` takes a list of steps. Each step gets the records from the step before it, and passes its result to the next one. Like a conveyor belt.

```ts
await Unicorn.aggregate([
  { $match: { weight: { $gt: 690 } } },
  { $sort: { weight: 1 } },
]);
// => Dunx, Ayna, Unicrom
```

Each step is its own `{ }`, because each one is a separate step.

| Step | Does |
|---|---|
| `$match` | keeps the records that fit, just like `find` |
| `$group` | makes groups and works something out for each one |
| `$sort`, `$limit` | the same as in lesson 4 |
| `$unwind` | takes a list apart |
| `$project` | picks the fields |
| `$lookup` | gets records from another collection |

## Groups

```ts
// How many unicorns are there of each gender?
await Unicorn.aggregate([
  { $group: { _id: '$gender', count: { $sum: 1 } } },
  { $sort: { _id: 1 } },
]);
// => { _id: 'f', count: 5 }
//    { _id: 'm', count: 7 }
```

There are two parts inside `$group`:

- **`_id` is what you group by.** It has nothing to do with the normal `_id`.
- **Everything else is a result you name yourself.** Here it's `count`.

`'$gender'` with a dollar sign means **the value of the gender field**. Without it, it's just the word "gender".

`{ $sum: 1 }` adds 1 for every record, so it counts. `{ $sum: '$weight' }` adds up the weights.

| Write | Get |
|---|---|
| `{ $sum: 1 }` | how many |
| `{ $sum: '$field' }` | the total |
| `{ $avg: '$field' }` | the average |
| `{ $max: '$field' }` | the largest |
| `{ $min: '$field' }` | the smallest |

Filter first, then group:

```ts
// The average number of vampires, for the ones that weigh less than 600
await Unicorn.aggregate([
  { $match: { weight: { $lt: 600 } } },
  { $group: { _id: '$gender', average: { $avg: '$vampires' } } },
  { $sort: { average: -1 } },
]);
// => { _id: 'f', average: 61.5 }
//    { _id: 'm', average: 50.5 }
```

For one result about everyone, group by `null`:

```ts
await Unicorn.aggregate([{ $group: { _id: null, lightest: { $min: '$weight' } } }]);
// => { _id: null, lightest: 421 }
```

## Filter the groups

The order of the steps matters. A `$match` **before** `$group` picks records. A `$match` **after** it picks groups, using the names you made up.

```ts
// Genders with more than 5 unicorns
await Unicorn.aggregate([
  { $group: { _id: '$gender', count: { $sum: 1 } } },
  { $match: { count: { $gt: 5 } } },
]);
// => { _id: 'm', count: 7 }
```

## Take a list apart

`$unwind` makes one record for each item in the list. Leia loves two things, so she becomes two records, one with apple and one with watermelon. Then you can group by the food.

```ts
// The food that the most female unicorns love
await Unicorn.aggregate([
  { $match: { gender: 'f' } },
  { $unwind: '$loves' },
  { $group: { _id: '$loves', count: { $sum: 1 } } },
  { $sort: { count: -1 } },
  { $limit: 1 },
]);
// => { _id: 'carrot', count: 3 }
```

Careful: after `$unwind`, Leia is in there twice. If you add up weights now, hers counts twice.

## Get the other record

`$lookup` follows a link, like in lesson 6. It puts what it finds in a list, so you `$unwind` it after.

```ts
// Tasks of more than 11 hours, with the name of the employee
await Task.aggregate([
  { $match: { hours: { $gt: 11 } } },
  { $sort: { hours: 1 } },
  { $lookup: { from: 'employees', localField: 'employee', foreignField: '_id', as: 'person' } },
  { $unwind: '$person' },
  { $project: { _id: 0, task: '$name', who: '$person.name' } },
]);
// => { task: 'guard the gate', who: 'Duncan' }
//    { task: 'map the desert', who: 'Siona' }
```

- `from`: the other collection, by its name in the database
- `localField`: the field **here** that holds the id
- `foreignField`: the field **there** that it matches
- `as`: your name for the result

In `$project`, `_id: 0` leaves it out, and `who: '$person.name'` makes a new field from another one.

## When it goes wrong

Take out all the steps except the first and run it. Then put them back one at a time and look at what comes out.

Now do the quiz: open `quiz.ts` in this folder, then run `bun quiz7`.
