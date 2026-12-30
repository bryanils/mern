import { useEffect, useState } from 'react';
import type { Item } from '../server/types';
import { searchItems } from './api';

export function ItemSearch({ onPick }: { onPick: (item: Item) => void }) {
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    let current = true;
    searchItems(query).then((found) => {
      if (current) setItems(found);
    });
    // Runs when the query changes, so a late answer to an old search is ignored.
    return () => {
      current = false;
    };
  }, [query]);

  return (
    <section>
      <h2>Find a tool</h2>
      <input
        type="search"
        aria-label="Search tools"
        placeholder="Search tools"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <ul aria-label="Tools">
        {items.map((item) => (
          <li key={item.id}>
            <span>
              {item.name}, ${(item.dailyCents / 100).toFixed(2)} a day
            </span>
            <button onClick={() => onPick(item)}>Choose</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
