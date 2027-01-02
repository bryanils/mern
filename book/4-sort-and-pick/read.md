# 4. Sort and pick

A filter decides **which** records you get. This lesson is about what you do with them: the order, how many, and which fields.

You add each step after `find` with a dot.

## Order

`1` goes up: small to large, A to Z. `-1` goes down.

```ts
await Unicorn.find({ weight: { $gt: 690 } }).sort({ weight: -1 });
// => Unicrom, Ayna, Dunx
```

With two fields, the second one only matters when the first is a tie:

```ts
await Unicorn.find({ weight: { $gt: 640 } }).sort({ gender: -1, weight: 1 });
// => Pilot, Kenny, Dunx, Unicrom, Ayna
```

All the males come first, lightest to heaviest. Then the females.

## How many

```ts
await Unicorn.find().sort({ weight: -1 }).limit(3);
// => Unicrom, Ayna, Dunx
```

`find()` with nothing in it means everyone.

`skip` leaves some out from the start. Use it with `limit` to make pages. This is page 3, with 2 on each page, so it skips the first 4:

```ts
await Unicorn.find().sort({ weight: -1 }).skip(4).limit(2);
// => Pilot, Leia
```

Always sort when you use `limit` or `skip`. Without a sort, Mongo can give you any order.

## Which fields

`select` takes the names of the fields you want. `_id` always comes along, unless you put a minus in front of it.

```ts
await Unicorn.find({ weight: { $gt: 700 } }).sort({ weight: 1 }).select('name gender -_id');
// => { name: 'Dunx', gender: 'm' }
//    { name: 'Ayna', gender: 'f' }
//    { name: 'Unicrom', gender: 'm' }
```

## One record, not a list

`find` always gives you a list, even when it finds only one. `findOne` gives you the record itself, or `null`. With a sort, it gives you the first one.

```ts
// The lightest one
await Unicorn.findOne().sort({ weight: 1 }).select('name weight -_id');
// => { name: 'Raleigh', weight: 421 }
```

## Just the number

```ts
await Unicorn.countDocuments({ gender: 'f' });
// => 5
```

## Every different value

`distinct` gives you each value once. The filter is optional and comes second.

```ts
await Unicorn.distinct('gender');
// => [ 'f', 'm' ]

await Unicorn.distinct('loves', { gender: 'f', weight: { $gt: 600 } });
// => [ 'apple', 'lemon', 'strawberry', 'watermelon' ]
```

On a list field, it takes the values out of all the lists.

## Good to know

In your app you'll often see `.lean()` at the end. It gives you plain objects, which is faster. Leave it off when you want to change the record and call `.save()`.

Now do the quiz: open `quiz.ts` in this folder, then run `bun quiz4`.
