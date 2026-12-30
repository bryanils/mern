# Tickets

Nineteen bugs. Each ticket says what a person saw, not what's wrong.

    bun dev         # start everything, then open http://localhost:4000
    bun check       # see which tickets are fixed
    bun check 3     # check one ticket and see why it fails

**No peeking until you're done:** `docs/SOLUTIONS.md`, `apps/api`, `toolshed/grade`, `toolshed/solutions` and `tools/make-challenge.mjs`. Stuck for 15 minutes on 10 to 19? Read **one** hint in [toolshed/HINTS.md](toolshed/HINTS.md).

For each bug: say the symptom back, reproduce it, find where good data turns bad, explain the cause, then make the smallest fix.

## Collections app: 1 to 9

Express and MongoDB. Fix the code in `challenge/api/src`.

**1. The portfolio cards are gone.** The home page shows accounts, but no totals. The logs have no errors.

**2. Portfolio totals are too high.** You can only see this once ticket 1 is fixed. Finance says the account count and outstanding balance don't match their own numbers. Some agencies are fine.

**3. Security report.** A tester with a valid Borealis API key opened an Acme consumer's record.

**4. We texted someone who opted out.** The consumer was on the list from `GET /api/consumers/textable`. Compliance wants to know why.

**5. Accounts are missing from the list.** An agency imported 200 accounts, but clicking through every page shows about 150.

**6. Activity shows a payment that never happened.** An agent tried to post more than the balance and got an error. The activity feed still says the payment posted.

**7. The balance is wrong after a busy minute.** Several payments landed on one account at about the same time. Every payment is listed, but the balance only dropped by some of them.

**8. A consumer was charged twice.** Their phone lost signal and the app retried. Both requests carried the same `Idempotency-Key`. Separate `curl` commands are too slow to reproduce this, so send the requests together from one script with `Promise.all`.

**9. The delinquent list is slow.** It was fast at launch. It now gets slower as agencies import accounts, even though each page is still small.

To call this API yourself, use the `collectionsApi` port in [ports.json](ports.json). Send the header `x-api-key: demo-acme-key`, or `demo-borealis-key` for the other agency.

If you change an index, press Ctrl+C and run `bun dev` again.

## Tool rental shop: 10 to 19

Express and React, no Mongo. Open http://localhost:4000/toolshed. You're logged in as Ana. Fix the code in `toolshed/server` and `toolshed/web`.

**Do these ten as your timed run:** three hours, no AI, and don't change the existing tests. Tickets 16, 18 and 19 have hidden checks, so write your own tests for those.

### Warm-up

**10. Free late returns cost $25 a day.** Late returns on the extension ladder are meant to be free. A customer brought one back two days late and was charged $50.

**11. Prices drop by themselves.** The pressure washer is $40 a day. By lunchtime the site said $29.16. Nobody changed it, and restarting the server puts it back to $40.

### Medium

**12. The same washer was rented twice.** We own one pressure washer. It was booked May 10 to 14, and the site still let someone book it May 8 to 20. Most clashing bookings are refused correctly.

**13. Cancelled, but still shows as taken.** A customer cancelled the washer. The item page keeps saying 0 are free for those dates. The strange part is that if you book it anyway, it works.

**14. We undercharge in March.** Accounting found some rentals billed one day short. It only happens to rentals over one weekend in the middle of March.

**15. The overdue reminder job is lying.** It reports 0 sent every day, but some customers do get their email. On some days the whole server crashes a moment after the job runs.

### Hard

**16. A customer gave herself $500 of store credit.** She isn't staff, and nobody touched her account. The logs only show her saving her own profile page.

**17. Search shows the wrong tools.** Type "saw" quickly and the list sometimes fills with tools that aren't saws. Type it slowly and it's fine.

**18. Every payment webhook is refused.** The payment provider says we answer 401 to all of them, and they're certain the secret is right. Our own script, `bun webhook`, works. A real request from them is saved in `toolshed/samples/provider-webhook.json`. Send it with `bun webhook samples/provider-webhook.json`.

**19. Two people booked the last trailer.** We own one. Two customers clicked Book at the same moment and both got a confirmation. Trying one after the other never reproduces it.
