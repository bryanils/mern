# 1. Filters

A collection is a pile of records. This is one record:

```ts
{ name: 'Leia', gender: 'f', weight: 601, vampires: 33 }
```

`vampires` is how many vampires the unicorn has killed. Yes, really. It's the book's data.

To find records, you write a **filter**. A filter is a description of the record you want. Mongo gives you every record that fits it.

## One fact

```ts
await Unicorn.find({ name: 'Leia' });
// => Leia
```

Read it as "the name is Leia".

## Several facts

Put them in the same `{ }` with commas. All of them must be true.

```ts
await Unicorn.find({ gender: 'f', weight: 601 });
// => Leia
```

## A rule instead of a value

Sometimes you don't want an exact value. Then you put a rule where the value would go. A rule has its own `{ }` and starts with `$`.

| Rule | Means |
|---|---|
| `{ $gt: 5 }` | more than 5 |
| `{ $gte: 5 }` | 5 or more |
| `{ $lt: 5 }` | less than 5 |
| `{ $lte: 5 }` | 5 or less |
| `{ $ne: 5 }` | not 5 |
| `{ $in: [5, 6] }` | 5 or 6 |
| `{ $nin: [5, 6] }` | not 5 and not 6 |

```ts
await Unicorn.find({ vampires: { $gt: 100 } });
// => Unicrom, Dunx
```

Two rules about the same field go in the same rule box:

```ts
await Unicorn.find({ vampires: { $gt: 50, $lt: 70 } });
// => Horny, Pilot
```

Don't write the field twice. JavaScript keeps only the last one.

## A line that isn't there

Nimue has no `vampires` line at all. `$exists` asks whether the line is there, and doesn't care about its value.

```ts
await Unicorn.find({ vampires: { $exists: false } });
// => Nimue
```

`$ne` and `$nin` also find records where the line is missing. If there's no value, then it's not 5.

## This OR that

Commas mean AND. For OR, use `$or` with a list of descriptions. A record needs to fit only one of them.

```ts
await Unicorn.find({ $or: [{ name: 'Leia' }, { vampires: { $gt: 100 } }] });
// => Unicrom, Leia, Dunx
```

Here two `{ }` is right, because they are two separate descriptions.

You can put normal facts next to `$or`. They must always be true:

```ts
await Unicorn.find({ gender: 'm', $or: [{ name: 'Leia' }, { vampires: { $gt: 100 } }] });
// => Unicrom, Dunx
```

Leia fits the `$or`, but she isn't male, so she's out.

## Remember

- A filter describes the record you want.
- Commas mean AND. `$or` means OR.
- A plain value means "is exactly this". A `{ $... }` is a rule.

Now do the quiz: open `quiz.ts` in this folder, then run `bun quiz1`.
