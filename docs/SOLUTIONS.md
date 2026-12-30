# Solutions (spoilers)

**Tickets 1 to 9:** the fixed code is in `apps/api/src`. Compare it with yours in `challenge/api/src`.

**Tickets 10 to 19:** the fixed files are in `toolshed/solutions`.

## 1. Portfolio cards are gone
- **Cause:** `$match` compares a string `agencyId` with a stored ObjectId. Mongoose casts ids in `find`, but not in `aggregate`, so nothing matches and nothing errors.
- **Fix:** `new Types.ObjectId(agencyId)` in the `$match`.
- **How to find it:** cut the pipeline down to its first stage and see whether anything comes out.

## 2. Totals are too high
- **Cause:** `$lookup` then `$unwind` turns one account with three payments into three documents, so `$group` counts its balance three times. A SQL join does the same.
- **Fix:** total the payments per account with `{ $sum: '$payments.amountCents' }` before grouping.
- **At scale:** `$lookup` loads every payment. A running total stored on the account, updated in the payment transaction, would be cheaper to read.

## 3. One agency read another's consumer
- **Cause:** `findById(consumerId)` ignores the tenant.
- **Fix:** `findOne({ _id: consumerId, agencyId })`. Return 404, not 403, so you don't confirm that the record exists.
- **Prevention:** test every route with another tenant's key, or put tenant scoping in one shared data layer.

## 4. Texted someone who opted out
- **Cause:** `{ 'phones.type': 'mobile', 'phones.consent': true }` lets different array elements satisfy each condition. A mobile without consent plus a landline with consent matches.
- **Fix:** `$elemMatch`, which requires one element to satisfy both.
- **Follow-up to raise:** find out who else was wrongly on the list.

## 5. Accounts missing from the list
- **Cause:** the cursor only holds `dueDate`. The next page asks for later dates, which skips the remaining accounts due that same day.
- **Fix:** put `_id` in the cursor as a tie-breaker: a later date, or the same date and a larger `_id`.
- **Why not `skip`:** it still walks every skipped entry, and shifts when rows are added.

## 6. Activity for a payment that never happened
- **Cause:** `Activity.create` is missing `{ session }`, so it runs outside the transaction and survives the rollback.
- **Fix:** pass `{ session }`. `create` needs its documents in an array when you pass options.
- **Prevention:** Mongoose can pass the session for you: `mongoose.set('transactionAsyncLocalStorage', true)`.

## 7. Wrong balance after simultaneous payments
- **Cause:** a lost update. The balance is read before the transaction, then written back as a fixed number. Two requests read 100, and both write 90.
- **Fix:** one atomic `findOneAndUpdate` with `balanceCents: { $gte: amountCents }` in the filter and `$inc` in the update.
- **Good point to make:** the transaction didn't help because the read happened outside it.

## 8. Charged twice
- **Cause:** the code checks for an existing key and then inserts, so simultaneous retries all pass the check. The index on the key isn't unique.
- **Fix:** make the index `{ unique: true }`. The code already handles the duplicate-key error (11000) by returning the first payment.
- **In production:** existing duplicates block the unique index, so you clean those up first.

## 9. Slow delinquent list
- **Cause:** the index starts with `dueDate`, so Mongo walks entries for every agency and status to find one page.
- **Fix:** `{ agencyId: 1, status: 1, dueDate: 1, _id: 1 }`. Equality fields first, then sort fields.
- **Proof:** in `explain('executionStats')`, `totalKeysExamined` falls from over a thousand to about the page size.

# Tickets 10 to 19

**10. Late fee.** `0 || 2500` is 2500, because `||` treats 0 as missing. Use `??`, which only replaces `null` and `undefined`.

**11. Price drift.** `quote` writes the discounted rate onto the shared catalogue item, so each long quote takes another 10% off. Work the rate out in a local variable. A function that calculates something shouldn't change its input.

**12. Double rental.** The check only sees a clash when the new start or end falls inside the old booking. It misses a new booking that surrounds the old one. Two periods overlap when each starts before the other ends: `start < b.end && b.start < end`.

**13. Stale cache.** Keys look like `availability:washer:2027-05-10:2027-05-14`, but cancelling deletes `availability:washer`, which never existed. Booking still worked because it skips the cache. Use `deletePrefix`, as creating a booking already does.

**14. Lost day.** Denver's clocks go forward on March 14, 2027, so that day has 23 hours. Three days comes to 2.96, and `Math.floor` makes it 2. Build the dates in UTC. Swapping `floor` for `round` also works, but hides the reason.

**15. Reminder job.** `forEach` doesn't wait for async functions, so the job returns before any email goes out. When one fails later, nothing catches it, and Node exits on an unhandled rejection. Use `for...of` with `await`, and a `try/catch` inside the loop so one failure doesn't stop the rest.

**16. Free store credit.** `req.body` goes straight into the update, so a customer can send `creditCents` or `role`. This is called mass assignment. Copy over only the fields customers may change. Then say what you'd do next: find out who else used it.

**17. Wrong search results.** A race. The search for `s` finds more tools, takes longer, and lands after `saw`. Ignore answers from old effects with a cleanup function, or cancel them with `AbortController`. Waiting until typing stops (debouncing) makes it rarer but doesn't fix it.

**18. Webhooks.** The signature covers the exact bytes sent. We parse the JSON and write it out again, which drops the spaces and turns `160.00` into `160`, so the signature no longer matches. Our own script happened to send JSON in the same form. Check the signature against the raw body, before parsing. Never "fix" this by skipping the check.

**19. Last trailer.** Both requests see one free before either saves. Here, a queue per item makes check-and-save one step. The queue must carry on after a refused booking. **Say this out loud in a review:** the queue only works with one server. With several, the database has to do it, using a transaction with a lock or one atomic conditional update.

## How to score yourself

Fixing six or seven with clear explanations is a strong first run. For each one, check that you can say the cause in a sentence without looking at the code.
