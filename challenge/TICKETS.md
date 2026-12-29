# Challenge: nine tickets

`challenge/api` is a copy of the API with nine planted bugs. Each ticket says what a user saw, not what is wrong.

**Avoid spoilers.** Until you finish, don't open `tools/make-challenge.mjs`, `docs/SOLUTIONS.md` or `apps/api`. `tests/tickets.test.ts` gives strong hints, so try to reproduce each bug yourself first.

## Setup

    bun run challenge

This starts the database, the broken API and the web page. When it says it's ready, open http://localhost:4001. Stop `bun run dev` first if it's running.

The challenge has its own database, `fiber_challenge`. If you change an index, press Ctrl+C and run `bun run challenge` again, because Mongo won't replace an existing index with a different one of the same name.

Check your work:

    bun run challenge:test            # all tickets
    bun run challenge:test 3       # one ticket

Start over, which deletes your fixes:

    bun run challenge:reset --force

## Tickets

1. **The portfolio cards are gone.** The home page shows accounts, but no totals. The logs have no errors.
2. **Portfolio totals are too high.** You can only see this once ticket 1 is fixed. Finance says the account count and outstanding balance don't match their own numbers. Some agencies are fine.
3. **Security report.** A tester with a valid Borealis API key opened an Acme consumer's record.
4. **We texted someone who opted out.** The consumer was on the list from `GET /api/consumers/textable`. Compliance wants to know why.
5. **Accounts are missing from the list.** An agency imported 200 accounts, but clicking through every page shows about 150.
6. **Activity shows a payment that never happened.** An agent tried to post more than the balance and got an error. The activity feed still says the payment posted.
7. **The balance is wrong after a busy minute.** Several payments landed on one account at about the same time. Every payment is listed, but the balance only dropped by some of them.
8. **A consumer was charged twice.** Their phone lost signal and the app retried. Both requests carried the same `Idempotency-Key`. Separate `curl` commands are too slow to reproduce this, so send the requests together from one script with `Promise.all`.
9. **The delinquent list is slow.** It was fast at launch. It now gets slower as agencies import accounts, even though each page is still small.

## How to practise

Give yourself 90 minutes, the length of their live round, and talk out loud. For each ticket, write down:

- **Symptom:** how you reproduced it
- **Cause:** the line, and why it causes the symptom
- **Fix:** what you changed, and what you chose not to do
- **Proof:** the test that failed before and passes now
- **Prevention:** what would stop it from happening again
