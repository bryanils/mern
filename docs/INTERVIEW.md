# Clerkie interview prep

## What they do

Clerkie makes [Fiber](https://getfiber.ai/), software for collection agencies, debt buyers and creditors. It covers a CRM, inventory management, an AI agent, communications, a payment portal and workflow automation. Its compliance engine blocks outbound contact based on rules.

So correct money, separate client data and contact rules matter a lot. Bring those up when you explain a bug's impact.

## Their stack

From a [Full-Stack Engineer post](https://builtin.com/job/full-stack-engineer/7742154) that was taken down in January 2026:

- **Named for the role:** Next.js, Tailwind CSS, Node.js, AWS, MongoDB, JavaScript/TypeScript
- **Preferred:** EC2, S3, Lambda, ELB, Mocha, Jest
- **Not named:** Express, Mongoose, Atlas or DocumentDB. This project uses Express and Mongoose because they're common, not because Clerkie confirmed them.

## Their process, from the same post

1. Coderbyte assessment
2. 20 to 30 minute recruiter screen
3. Take-home, then a **45-minute live review** with a senior engineer
4. **90-minute live coding** with another senior engineer
5. 45 minutes with an executive

It may have changed, so ask your recruiter. Also ask whether AI tools are allowed on the take-home, and follow the answer. The review will test whether you understand every line.

## Debugging routine

1. **Restate** the bug: what was expected, and what happened.
2. **Reproduce** it with the smallest request or test you can.
3. **Locate** it. Follow the data from UI to route to service to database, and check it halfway.
4. **Explain** the cause before you edit anything.
5. **Fix** the smallest thing that removes the cause.
6. **Prove** it with a test that failed before.
7. **Look around** for the same mistake elsewhere.

## Take-home

- Get it running and commit the untouched code first, so your diff is clean.
- Make one commit per bug.
- Add a short README covering each bug's cause, fix and proof, then what you'd do with more time.
- Mention unrelated problems you spot. Don't rewrite the app.

## Useful things to say in the live round

- **Starting:** "I'll reproduce it first, so I know when it's fixed."
- **Thinking:** "My guess is the filter. If I'm right, this query returns nothing."
- **Guess was wrong:** "That rules out the query, so the problem is after it."
- **Stuck:** "I know the data is right here and wrong there. I'll check the step in between."
- **Given a hint:** "So the balance may be stale by the time we write it. Let me test that." Say the hint back in your own words, then act on it.
- **Don't know the syntax:** "I want an atomic decrement. I'll check the docs for the operator."

## Tell your story

Prepare two or three real examples from your own work: a hard bug, a tradeoff you made, and something you'd do differently.

You know Express, React and Node, so be direct about Mongo: "I've worked mostly with other databases, and I've been building with Mongo to get up to speed." Then talk about what you learned here.

## Questions for them

- Do you run Atlas or DocumentDB, and why?
- How do you keep one agency's data separate from another's?
- How do you handle retries and duplicate payments?
- What was the last production bug that was hard to track down?
