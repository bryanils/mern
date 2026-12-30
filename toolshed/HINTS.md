# Hints

Read one at a time. The first hint says where to look. The second nearly gives it away.

## 10
- Look at how the late fee per day is chosen in `returnBooking`.
- What does JavaScript think `0 || 2500` is?

## 11
- What do $40.00, $36.00, $32.40 and $29.16 have in common?
- `quote` is handed the real catalogue item, not a copy.

## 12
- Draw both bookings as bars on a timeline.
- The check asks whether the new start or the new end lands inside the old booking. What if neither does?

## 13
- The item page and the Book button get their numbers from different functions.
- Compare the cache key that gets saved with the one that gets deleted on cancel.

## 14
- What happens to clocks in Denver on March 14, 2027?
- How many hours long is that day, and what does `Math.floor` do with that?

## 15
- When does the `return` line run, compared with the emails being sent?
- `forEach` ignores the promises it gets back. Then think about what one bad address should do to the rest.

## 16
- Send `PATCH /api/me` yourself, with an extra field.
- TypeScript types don't exist while the code is running. Nothing checks what's in `req.body`.

## 17
- Every keystroke starts a search. Look at how long `s` takes compared with `saw`.
- Whichever answer arrives last wins. How can an effect tell that its answer is out of date?

## 18
- Compare what the script sends by default with the sample file, character by character.
- By the time we check the signature, the body has been parsed and turned back into text. Is it still the same text?

## 19
- Write a test that sends two bookings with `Promise.all`.
- Both requests check before either one saves. Checking and saving need to happen as one step, per item.
