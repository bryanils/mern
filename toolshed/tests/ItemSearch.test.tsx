// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import type { Item } from '../server/types';
import { searchItems } from '../web/api';
import { ItemSearch } from '../web/ItemSearch';

vi.mock('../web/api');
afterEach(cleanup);

const item = (name: string): Item => ({ id: name, name, dailyCents: 1_000, stock: 1 });

test('Ticket 17: the list matches what is in the search box', async () => {
  // Each search waits until we answer it, so we choose the order the answers arrive in.
  const answer: Record<string, (items: Item[]) => void> = {};
  vi.mocked(searchItems).mockImplementation((query) => new Promise((resolve) => (answer[query] = resolve)));

  render(<ItemSearch onPick={() => {}} />);
  const box = screen.getByLabelText('Search tools');
  fireEvent.change(box, { target: { value: 's' } });
  fireEvent.change(box, { target: { value: 'saw' } });

  await act(async () => answer['saw']!([item('Tile saw')]));
  await act(async () => answer['s']!([item('Floor sander'), item('Pressure washer')]));

  expect(screen.queryByText(/Tile saw/)).not.toBeNull();
  expect(screen.queryByText(/Floor sander/)).toBeNull();
});
