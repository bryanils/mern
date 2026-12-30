import type { Item } from './types';

// The catalogue hardly ever changes, so it is loaded once and kept in memory.
let items = new Map<string, Item>();

export const loadCatalog = (list: Item[]) => {
  items = new Map(list.map((item) => [item.id, { ...item }]));
};
export const getItem = (id: string) => items.get(id);
export const allItems = () => [...items.values()];
