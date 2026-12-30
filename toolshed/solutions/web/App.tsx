import { useCallback, useEffect, useState } from 'react';
import type { Booking, Item } from '../server/types';
import { cancelBooking, createBooking, getAvailability, getBookings } from './api';
import { ItemSearch } from './ItemSearch';

export function App() {
  const [item, setItem] = useState<Item | null>(null);
  const [start, setStart] = useState('2027-05-10');
  const [end, setEnd] = useState('2027-05-14');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [message, setMessage] = useState('');

  const refresh = useCallback(() => getBookings().then(setBookings), []);
  useEffect(() => {
    void refresh();
  }, [refresh]);

  // Runs an action and shows its result, or the error the API sent back.
  const run = async (action: () => Promise<string>) => {
    try {
      setMessage(await action());
      await refresh();
    } catch (err) {
      setMessage((err as Error).message);
    }
  };

  return (
    <main>
      <h1>Toolshed</h1>
      <ItemSearch onPick={setItem} />

      <h2>Book {item ? item.name : 'a tool'}</h2>
      <div className="row">
        <label>
          From <input type="date" value={start} onChange={(e) => setStart(e.target.value)} />
        </label>
        <label>
          Back on <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
        </label>
        <button
          disabled={!item}
          onClick={() => run(async () => `${await getAvailability(item!.id, start, end)} free for those dates`)}
        >
          Check
        </button>
        <button
          disabled={!item}
          onClick={() =>
            run(async () => {
              const { booking } = await createBooking(item!.id, start, end);
              return `Booked for $${(booking.totalCents / 100).toFixed(2)}`;
            })
          }
        >
          Book
        </button>
      </div>
      <p className="message" role="status">
        {message}
      </p>

      <h2>Your bookings</h2>
      <ul>
        {bookings.map((b) => (
          <li key={b.id}>
            <span>
              {b.itemId}, {b.start} to {b.end}, {b.status}
            </span>
            {b.status === 'active' && (
              <button
                onClick={() =>
                  run(async () => {
                    await cancelBooking(b.id);
                    return 'Cancelled';
                  })
                }
              >
                Cancel
              </button>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}
