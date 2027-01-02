# 6. Linking

Records in one collection often belong to records in another. Employees have tasks. In your app, consumers have accounts.

The link is an **id**. The task stores the id of its employee, and nothing else about them:

```ts
{ _id: 812, name: 'Nayla', manager: 698 }               // an employee
{ _id: 6, name: 'fix the wall', hours: 6, employee: 812 } // a task
```

`employee: 812` points at Nayla. `manager: 698` points at another employee, Duncan.

## Follow the link

Get the first record, then use the id in it to find the second one.

```ts
// Who is Nayla's manager?
const nayla = await Employee.findOne({ name: 'Nayla' });

await Employee.findOne({ _id: nayla.manager }).select('name -_id');
// => { name: 'Duncan' }
```

## Follow it backwards

Get the person, then find everything that points at them.

```ts
// What does Siona have to do?
const siona = await Employee.findOne({ name: 'Siona' });

await Task.find({ employee: siona._id });
// => map the desert
```

Which way do you go? Look at **which record holds the id**. The task holds the employee's id, so you search the tasks for it.

## Filter by something in the other collection

You want the tasks of everyone whose mother is Chani. This finds nothing, because a task has no mother in it, only an id:

```ts
await Task.find({ 'employee.family.mother': 'Chani' });
// => nobody
```

Do it in two steps. First get the ids of the right people, then find the tasks that have one of those ids:

```ts
const ids = await Employee.distinct('_id', { 'family.mother': 'Chani' });

await Task.find({ employee: { $in: ids } });
// => count the spice
```

It works in the other direction too. Start with the collection that has the fact you know, collect the ids, and use them on the other collection.

## Fill in the link

`populate` swaps the id for the record it points to. The word in quotes must be a link on the record you start from. Here a task has `employee`, and an employee has `manager`. Those are the only two.

```ts
await Task.findOne({ name: 'map the desert' })
  .select('name employee -_id')
  .populate('employee', 'name manager -_id')
  .lean();
// => { name: 'map the desert', employee: { name: 'Siona', manager: 703 } }
```

The second part of `populate` picks the fields, like `select`.

`populate` runs **after** the tasks are found. You can't use it to filter.

## An object inside a record

Some employees have a `family` object. It isn't a link, because the data is right there in the record. You reach into it with a dot and quotes:

```ts
await Employee.find({ 'family.father': 'Moneo' });
// => Siona
```

## Inside, or linked?

- **Inside the record** when it's small, and you always want it together. Like a person's phones.
- **Its own collection, with a link,** when there can be a lot of it, or you search it by itself. Like payments.

## Work with the result

What you get back is normal JavaScript, so you can add things up yourself:

```ts
const long = await Task.find({ hours: { $gt: 10 } });

long.reduce((total, task) => total + task.hours, 0);
// => 39
```

`total` starts at 0, and every task adds its hours.

Now do the quiz: open `quiz.ts` in this folder, then run `bun quiz6`.
