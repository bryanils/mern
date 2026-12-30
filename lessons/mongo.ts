import { db, show, done } from './db';

// Write queries here, save, then run: bun mongo

await show(db.accounts.find({ status: 'active' }).limit(2));

await done();
