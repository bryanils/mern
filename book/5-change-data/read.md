# 5. Change data

An update takes two things, in this order:

1. **Who:** a filter, the same as in `find`.
2. **What to do:** a box with an action in it.

```ts
await Unicorn.updateOne({ name: 'Roooooodles' }, { $set: { weight: 590 } });

await Unicorn.findOne({ name: 'Roooooodles' }).select('name weight -_id');
// => { name: 'Roooooodles', weight: 590 }
```

Read it as "find Roooooodles, and set the weight to 590". The other fields stay the same.

## Actions

| Action | Does |
|---|---|
| `$set` | puts in a value, and adds the field if it isn't there |
| `$unset` | removes the field |
| `$inc` | adds to a number. Use a minus to subtract |
| `$push` | adds an item to a list |
| `$pull` | removes an item from a list |

Each action has its own box with the field and the value:

```ts
// Pilot got 2 vampires too many
await Unicorn.updateOne({ name: 'Pilot' }, { $inc: { vampires: -2 } });

await Unicorn.findOne({ name: 'Pilot' }).select('name vampires -_id');
// => { name: 'Pilot', vampires: 52 }
```

```ts
await Unicorn.updateOne({ name: 'Aurora' }, { $push: { loves: 'sugar' } });
await Unicorn.updateOne({ name: 'Aurora' }, { $pull: { loves: 'grape' } });

await Unicorn.findOne({ name: 'Aurora' }).select('name loves -_id');
// => { name: 'Aurora', loves: [ 'carrot', 'sugar' ] }
```

To do two different things at once, put both actions in the same box, with a comma:

```ts
await Unicorn.updateOne({ name: 'Dunx' }, { $set: { gender: 'f' }, $inc: { weight: 5 } });

await Unicorn.findOne({ name: 'Dunx' }).select('name gender weight -_id');
// => { name: 'Dunx', weight: 709, gender: 'f' }
```

**Always use an action.** In plain MongoDB, an old-style update without `$set` replaces the whole record, and every other field is gone.

## One or many

`updateOne` changes only the **first** record it finds, even when more of them fit. `updateMany` changes all of them.

```ts
await Unicorn.updateMany({ weight: { $lt: 500 } }, { $set: { hungry: true } });

await Unicorn.find({ hungry: true });
// => Aurora, Raleigh
```

## Did it work?

Updating nobody is **not** an error. The answer tells you what happened:

```ts
const result = await Unicorn.updateOne({ name: 'Nobody' }, { $set: { weight: 1 } });

result.matchedCount;
// => 0
```

`matchedCount` is how many it found. `modifiedCount` is how many it changed.

## Add if it isn't there

`upsert` updates the record when it exists, and creates it when it doesn't.

```ts
await Unicorn.updateOne({ name: 'Comet' }, { $inc: { vampires: 1 } }, { upsert: true });
await Unicorn.updateOne({ name: 'Comet' }, { $inc: { vampires: 1 } }, { upsert: true });

await Unicorn.findOne({ name: 'Comet' }).select('name vampires -_id');
// => { name: 'Comet', vampires: 2 }
```

The first line created Comet. The second one found Comet and added 1.

## Add and delete

```ts
await Unicorn.create({ name: 'Blaze', weight: 610, gender: 'm' });
await Unicorn.deleteOne({ name: 'Unicrom' });

await Unicorn.find({ weight: { $gt: 700 } });
// => Ayna, Dunx
```

`deleteMany` deletes everyone who fits the filter. **`deleteMany({})` deletes everything.** Run the same filter with `find` first, so you can see who is about to go.

Now do the quiz: open `quiz.ts` in this folder, then run `bun quiz5`.
