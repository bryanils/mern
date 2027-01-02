# MERN practice

Two small apps with bugs planted in them, for practising before a debugging interview: a debt-collection app (Express, MongoDB, Next.js) and a tool rental shop (Express, React).

    bun install     # once
    bun dev         # start everything, then open http://localhost:4000
    bun check       # see which tickets are fixed

Start with [TICKETS.md](TICKETS.md).

## Learning Mongo

**Start here:** [book/](book) has eight lessons based on The Little MongoDB Book. Each folder has a `read.md` and a `quiz.ts`. Run the quizzes with `bun quiz1` to `bun quiz8`.

- [lessons/lesson1.ts](lessons/lesson1.ts): short exercises. Check them with `bun lesson1`
- [lessons/lesson1b.ts](lessons/lesson1b.ts): every way to say "not" about one field. Check them with `bun lesson1b`
- [lessons/lesson2.ts](lessons/lesson2.ts): ten more at the same level. Check them with `bun lesson2`
- [lessons/lesson2b.ts](lessons/lesson2b.ts): every way to say "not" about a list. Check them with `bun lesson2b`
- [lessons/lesson3.ts](lessons/lesson3.ts): sorting, paging, counting and using what comes back. `bun lesson3`
- [lessons/lesson4.ts](lessons/lesson4.ts): filters with a catch. `bun lesson4`
- [lessons/lesson5.ts](lessons/lesson5.ts): more than one collection. `bun lesson5`
- [lessons/lesson5b.ts](lessons/lesson5b.ts): `populate`. `bun lesson5b`
- [lessons/lesson6.ts](lessons/lesson6.ts): change data, and transactions. `bun lesson6`
- [lessons/lesson7.ts](lessons/lesson7.ts): totals with `aggregate`. `bun lesson7`
- [lessons/lesson8.ts](lessons/lesson8.ts): find the bug. `bun lesson8`
- [lessons/lesson9.ts](lessons/lesson9.ts): indexes, paging and design. `bun lesson9`
- [lessons/mongo.ts](lessons/mongo.ts): try any query. Run it with `bun mongo`
- [docs/MONGO.md](docs/MONGO.md): example queries to copy from

## For the interview

- [docs/INTERVIEW.md](docs/INTERVIEW.md): Clerkie's stack, process, and how to talk through a problem
- [docs/SOLUTIONS.md](docs/SOLUTIONS.md): all the answers, for afterwards
