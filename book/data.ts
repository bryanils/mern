// The data every book lesson uses. Unicorns and employees are adapted from The Little MongoDB Book
// by Karl Seguin (CC BY-NC 3.0). Surveys 1 to 4 are from the MongoDB manual's $elemMatch page.
export type Row = Record<string, any>;

export const unicorns: Row[] = [
  { name: 'Horny', weight: 600, loves: ['carrot', 'papaya'], gender: 'm', vampires: 63 },
  { name: 'Aurora', weight: 450, loves: ['carrot', 'grape'], gender: 'f', vampires: 43 },
  { name: 'Unicrom', weight: 984, loves: ['energon', 'redbull'], gender: 'm', vampires: 182 },
  { name: 'Roooooodles', weight: 575, loves: ['apple'], gender: 'm', vampires: 99 },
  { name: 'Solnara', weight: 550, loves: ['apple', 'carrot', 'chocolate'], gender: 'f', vampires: 80 },
  { name: 'Ayna', weight: 733, loves: ['strawberry', 'lemon'], gender: 'f', vampires: 40 },
  { name: 'Kenny', weight: 690, loves: ['grape', 'lemon'], gender: 'm', vampires: 39 },
  { name: 'Raleigh', weight: 421, loves: ['apple', 'sugar'], gender: 'm', vampires: 2 },
  { name: 'Leia', weight: 601, loves: ['apple', 'watermelon'], gender: 'f', vampires: 33 },
  { name: 'Pilot', weight: 650, loves: ['apple', 'watermelon'], gender: 'm', vampires: 54 },
  { name: 'Nimue', weight: 540, loves: ['grape', 'carrot'], gender: 'f' },
  { name: 'Dunx', weight: 704, loves: ['grape', 'watermelon'], gender: 'm', vampires: 165 },
];

export const orders: Row[] = [
  { name: 'Ana', items: [{ product: 'shirt', color: 'red', price: 20 }, { product: 'hat', color: 'blue', price: 15 }] },
  { name: 'Ben', items: [{ product: 'shirt', color: 'blue', price: 25 }] },
  { name: 'Cy', items: [{ product: 'hat', color: 'red', price: 15 }] },
  { name: 'Di', items: [{ product: 'shirt', color: 'red', price: 30 }, { product: 'socks', price: 5 }] },
  { name: 'Eli', items: [{ product: 'socks', price: 5 }] },
];

export const surveys: Row[] = [
  { name: 'survey 1', results: [{ product: 'abc', score: 10 }, { product: 'xyz', score: 5 }] },
  { name: 'survey 2', results: [{ product: 'abc', score: 8 }, { product: 'xyz', score: 7 }] },
  { name: 'survey 3', results: [{ product: 'abc', score: 7 }, { product: 'xyz', score: 8 }] },
  { name: 'survey 4', results: [{ product: 'abc', score: 7 }, { product: 'def', score: 8 }] },
  { name: 'survey 5', results: [{ product: 'abc', score: 9 }] },
  { name: 'survey 6', results: [{ product: 'xyz' }] },
  { name: 'survey 7', results: [{ product: 'abc', score: 6 }, { product: 'xyz' }] },
];

export const employees: Row[] = [
  { _id: 485, name: 'Leto', family: { mother: 'Chani', father: 'Paul' } },
  { _id: 501, name: 'Ghanima', manager: 485, family: { mother: 'Chani', father: 'Paul' } },
  { _id: 698, name: 'Duncan', manager: 485 },
  { _id: 703, name: 'Moneo', manager: 485 },
  { _id: 811, name: 'Siona', manager: 703, family: { father: 'Moneo' } },
  { _id: 812, name: 'Nayla', manager: 698 },
];

export const tasks: Row[] = [
  { _id: 1, name: 'guard the gate', hours: 12, employee: 698 },
  { _id: 2, name: 'train the guards', hours: 8, employee: 698 },
  { _id: 3, name: 'write the speech', hours: 4, employee: 703 },
  { _id: 4, name: 'plan the trip', hours: 11, employee: 703 },
  { _id: 5, name: 'map the desert', hours: 16, employee: 811 },
  { _id: 6, name: 'fix the wall', hours: 6, employee: 812 },
  { _id: 7, name: 'count the spice', hours: 9, employee: 501 },
];
