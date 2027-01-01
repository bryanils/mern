// SPOILERS. The right result for every quiz question, worked out in plain JavaScript.
import { employees, surveys, tasks, unicorns, type Row } from './data';

export type Answer =
  | { records: Row[] } // which records came back, in any order
  | { exact: unknown; anyOrder?: true } // the values themselves
  | { after: Row[] } // what the unicorns look like after a change
  | { index: { query: Row; sort?: Row; unique?: true } }; // an index that must do this job

const records = (rows: Row[]): Answer => ({ records: rows });
const exact = (value: unknown): Answer => ({ exact: value });
const anyOrder = (value: unknown): Answer => ({ exact: value, anyOrder: true });
const after = (change: (u: Row) => Row | null): Answer => ({
  after: unicorns.map((u) => change(structuredClone(u))).filter((u) => u !== null),
});
const only = (name: string, change: (u: Row) => void) =>
  after((u) => {
    if (u.name === name) change(u);
    return u;
  });

const pick = (rows: Row[], ...keys: string[]) => rows.map((r) => Object.fromEntries(keys.map((k) => [k, r[k]])));
const sum = (rows: Row[], key: string) => rows.reduce((total, r) => total + (r[key] ?? 0), 0);
const loves = (u: Row, ...foods: string[]) => foods.some((f) => u.loves.includes(f));
const some = (test: (r: Row) => boolean) => records(surveys.filter((s) => s.results.some(test)));
const every = (test: (r: Row) => boolean) => records(surveys.filter((s) => s.results.every(test)));
const perGender = (rows: Row[], field: string, value: (group: Row[]) => number) =>
  ['m', 'f'].map((g) => ({ _id: g, [field]: value(rows.filter((u) => u.gender === g)) }));

const foods = [...new Set(unicorns.flatMap((u) => u.loves as string[]))];
const hours = employees
  .map((e) => ({ _id: e._id, name: e.name, hours: sum(tasks.filter((t) => t.employee === e._id), 'hours') }))
  .filter((e) => e.hours > 0)
  .sort((a, b) => b.hours - a.hours);
const employee = (name: string) => employees.find((e) => e.name === name)!;
const tasksOf = (name: string) => tasks.filter((t) => t.employee === employee(name)._id);

export const answers: Record<string, Record<number, Answer>> = {
  '1-filters': {
    1: records(unicorns.filter((u) => u.gender === 'm')),
    2: records(unicorns.filter((u) => u.gender === 'f' && u.weight < 600)),
    3: records(unicorns.filter((u) => u.weight >= 600 && u.weight <= 700)),
    4: records(unicorns.filter((u) => ['Leia', 'Pilot', 'Dunx'].includes(u.name))),
    5: records(unicorns.filter((u) => 'vampires' in u)),
    6: records(unicorns.filter((u) => u.name !== 'Kenny')),
    7: records(unicorns.filter((u) => u.weight < 500 || u.weight > 900)),
    8: records(unicorns.filter((u) => u.gender === 'f' && (u.weight > 600 || u.vampires > 50))),
  },
  '2-lists': {
    1: records(unicorns.filter((u) => loves(u, 'carrot'))),
    2: records(unicorns.filter((u) => loves(u, 'lemon', 'sugar'))),
    3: records(unicorns.filter((u) => !loves(u, 'apple'))),
    4: records(unicorns.filter((u) => !loves(u, 'grape', 'carrot'))),
    5: records(unicorns.filter((u) => loves(u, 'grape') && loves(u, 'carrot'))),
    6: records(unicorns.filter((u) => u.loves.length === 1)),
    7: records(unicorns.filter((u) => u.gender === 'm' && !loves(u, 'grape'))),
  },
  '3-lists-of-objects': {
    1: some((r) => r.product === 'def'),
    2: some((r) => r.score >= 10),
    3: every((r) => r.product !== 'xyz'),
    4: some((r) => r.product === 'xyz' && r.score < 8),
    5: some((r) => r.product === 'abc' && r.score >= 8),
    6: some((r) => r.product !== 'abc'),
    7: every((r) => !(r.score > 8)),
    8: every((r) => !('score' in r)),
    9: some((r) => !('score' in r)),
  },
  '4-sort-and-pick': {
    1: exact(pick(unicorns.toSorted((a, b) => a.weight - b.weight).slice(0, 2), 'name', 'weight')),
    2: exact(unicorns.toSorted((a, b) => (b.vampires ?? 0) - (a.vampires ?? 0))[0]),
    3: exact(unicorns.filter((u) => u.weight > 600).length),
    4: exact(pick(unicorns.filter((u) => u.gender === 'f').toSorted((a, b) => b.weight - a.weight), 'name')),
    5: exact(
      pick(
        unicorns.toSorted((a, b) => a.gender.localeCompare(b.gender) || (b.vampires ?? -1) - (a.vampires ?? -1)),
        'name',
      ),
    ),
    6: exact(pick(unicorns.toSorted((a, b) => (a.name < b.name ? -1 : 1)).slice(4, 8), 'name')),
    7: anyOrder(foods),
  },
  '5-change-data': {
    1: only('Pilot', (u) => (u.weight = 660)),
    2: only('Raleigh', (u) => (u.vampires += 3)),
    3: only('Ayna', (u) => u.loves.push('apple')),
    4: only('Leia', (u) => (u.loves = ['apple'])),
    5: after((u) => (u.gender === 'm' ? { ...u, vaccinated: true } : u)),
    6: after((u) => (u.weight > 700 ? { ...u, weight: u.weight - 10 } : u)),
    7: only('Kenny', (u) => Object.assign(u, { weight: 700, vampires: u.vampires + 1 })),
    8: after((u) => (u.vampires < 40 ? null : u)),
    9: { after: [...unicorns, { name: 'Star', weight: 500, gender: 'f' }] },
  },
  '6-linking': {
    1: records(employees.filter((e) => e.manager === 485)),
    2: exact(employee('Moneo')),
    3: records(tasksOf('Moneo')),
    4: records(employees.filter((e) => e.family?.father === 'Paul')),
    5: records(tasks.filter((t) => employees.some((e) => e._id === t.employee && e.manager === 485))),
    6: records(employees.filter((e) => tasksOf(e.name).some((t) => t.hours > 10))),
    7: exact({ name: 'fix the wall', employee: { name: 'Nayla' } }),
    8: exact(sum(tasksOf('Duncan'), 'hours')),
  },
  '7-totals': {
    1: anyOrder(perGender(unicorns, 'total', (g) => sum(g, 'weight'))),
    2: anyOrder(perGender(unicorns.filter((u) => u.weight > 600), 'count', (g) => g.length)),
    3: anyOrder(perGender(unicorns, 'heaviest', (g) => Math.max(...g.map((u) => u.weight)))),
    4: exact([{ _id: null, total: sum(unicorns, 'vampires') }]),
    5: exact(
      foods
        .map((f) => ({ _id: f, count: unicorns.filter((u) => loves(u, f)).length }))
        .sort((a, b) => b.count - a.count || (a._id < b._id ? -1 : 1))
        .slice(0, 3),
    ),
    6: exact(pick(hours, '_id', 'hours')),
    7: exact(pick(hours.filter((e) => e.hours > 14), '_id', 'hours')),
    8: exact(pick(hours.slice(0, 2), 'name', 'hours')),
  },
  '8-indexes': {
    1: exact(12),
    2: { index: { query: { weight: 600 } } },
    3: { index: { query: { name: 'Pilot' }, unique: true } },
    4: { index: { query: { gender: 'f' }, sort: { weight: -1 } } },
    5: { index: { query: { gender: 'm', vampires: { $gt: 50 } }, sort: { weight: 1 } } },
  },
};
