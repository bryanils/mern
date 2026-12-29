# Solutions (spoilers)

The fixed code is in `apps/api/src`. Compare it with yours in `challenge/api/src`.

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
