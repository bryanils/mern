# 3. Lists of objects

The items in a list can be objects with their own fields. Your app's `phones` are like this. So are these orders:

```
Ana: red shirt $20,  blue hat $15
Ben: blue shirt $25
Cy:  red hat $15
Di:  red shirt $30,  socks $5 (no color line)
Eli: socks $5 (no color line)
```

Ana's order, written out:

```ts
{ name: 'Ana', items: [
  { product: 'shirt', color: 'red',  price: 20 },
  { product: 'hat',   color: 'blue', price: 15 },
] }
```

There are two tools: the **dot** and **`$elemMatch`**.

## The dot: one fact, one bag

`'items.product'` collects every product in the list into a bag. Ana's bag is `shirt, hat`. After that, everything works like lesson 2. The quotes are required.

```ts
await Order.find({ 'items.product': 'hat' });
// => Ana, Cy

await Order.find({ 'items.price': { $gt: 22 } });
// => Ben, Di

await Order.find({ 'items.product': { $ne: 'shirt' } });
// => Cy, Eli
```

The last one means "the bag doesn't contain shirt". Ana is out. She has a hat too, but there is a shirt in her bag.

## Where the dot goes wrong

Who bought a **blue shirt**? Only Ben. Watch this:

```ts
await Order.find({ 'items.product': 'shirt', 'items.color': 'blue' });
// => Ana, Ben
```

Ana shouldn't be there. Her shirt is red. But each line makes its own bag:

- Products: `shirt, hat`. Contains shirt? Yes.
- Colors: `red, blue`. Contains blue? Yes.

Both are yes, so she's in. The bags don't remember which color went with which product.

## $elemMatch: one item at a time

`$elemMatch` means **"has one item that fits this description"**. It takes one `{ }`, and that box describes one item.

```ts
await Order.find({ items: { $elemMatch: { product: 'shirt', color: 'blue' } } });
// => Ben
```

It checks Ana's shirt: blue? No. It checks her hat: a shirt? No. No single item fits, so she's out.

- It goes on the list itself: `items`, with no dot.
- Inside the box you're looking at one item, so you write `product`, not `'items.product'`.

Rules work inside the box too:

```ts
await Order.find({ items: { $elemMatch: { product: 'shirt', price: { $lt: 25 } } } });
// => Ana
```

## "Not", both ways

These two sound alike and mean different things:

```ts
// NONE of the items are a shirt
await Order.find({ 'items.product': { $ne: 'shirt' } });
// => Cy, Eli

// AT LEAST ONE item is something other than a shirt
await Order.find({ items: { $elemMatch: { product: { $ne: 'shirt' } } } });
// => Ana, Cy, Di, Eli
```

Ana and Di have a shirt and also something else. They fit the second one, but not the first.

A missing line works the same way:

```ts
// NONE of the items have a color line
await Order.find({ 'items.color': { $exists: false } });
// => Eli

// AT LEAST ONE item has no color line
await Order.find({ items: { $elemMatch: { color: { $exists: false } } } });
// => Di, Eli
```

## Turning any rule around

`$not` goes around a rule and means "the bag has nothing that fits it".

```ts
// NONE of the prices are over 22
await Order.find({ 'items.price': { $not: { $gt: 22 } } });
// => Ana, Cy, Eli
```

`{ $lte: 22 }` is not the same. It asks for at least one price of 22 or less, and Di has one:

```ts
await Order.find({ 'items.price': { $lte: 22 } });
// => Ana, Cy, Di, Eli
```

## Which one do I use?

1. Must several facts be true about the **same item**? `$elemMatch`.
2. Do you want **at least one item that is not** something? `$elemMatch`.
3. Anything else? The dot.

Now do the quiz: open `quiz.ts` in this folder, then run `bun book3`.
