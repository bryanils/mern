# 2. Lists

A field can hold a list:

```ts
{ name: 'Leia', loves: ['apple', 'watermelon'] }
```

Think of `loves` as a **bag** of values. Every rule asks one question about the whole bag.

## Is it in the bag?

Write a plain value, the same way as with a normal field.

```ts
await Unicorn.find({ loves: 'watermelon' });
// => Leia, Pilot, Dunx
```

Leia also loves apple. That doesn't matter. The question is only "is watermelon in the bag?"

## Is at least one of these in the bag?

```ts
await Unicorn.find({ loves: { $in: ['papaya', 'energon'] } });
// => Horny, Unicrom
```

## Is it NOT in the bag?

On a list, read `$ne` as **"doesn't contain"**.

```ts
await Unicorn.find({ loves: { $ne: 'carrot' } });
// => Unicrom, Roooooodles, Ayna, Kenny, Raleigh, Leia, Pilot, Dunx
```

Aurora loves carrot and grape. She is out, because carrot is in her bag. The grape doesn't save her.

`$nin` is the same for several values: **"contains none of these"**.

```ts
await Unicorn.find({ loves: { $nin: ['apple', 'carrot', 'grape'] } });
// => Unicrom, Ayna
```

## Are ALL of these in the bag?

```ts
await Unicorn.find({ loves: { $all: ['apple', 'watermelon'] } });
// => Leia, Pilot
```

`$in` needs one of them. `$all` needs every one.

## How many are in the bag?

```ts
await Unicorn.find({ loves: { $size: 3 } });
// => Solnara
```

## Remember

| Rule | Question about the bag |
|---|---|
| `'x'` | does it contain x? |
| `{ $in: ['x', 'y'] }` | does it contain x or y? |
| `{ $all: ['x', 'y'] }` | does it contain x and y? |
| `{ $ne: 'x' }` | does it NOT contain x? |
| `{ $nin: ['x', 'y'] }` | does it contain neither? |
| `{ $size: 2 }` | does it hold exactly 2 things? |

Now do the quiz: open `quiz.ts` in this folder, then run `bun book2`.
