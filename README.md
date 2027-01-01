# MERN practice

Two small apps with bugs planted in them, for practising before a debugging interview: a debt-collection app (Express, MongoDB, Next.js) and a tool rental shop (Express, React).

    bun install     # once
    bun dev         # start everything, then open http://localhost:4000
    bun check       # see which tickets are fixed

Start with [TICKETS.md](TICKETS.md).

## Learning Mongo

**Start here:** [book/](book) has eight lessons based on The Little MongoDB Book. Each folder has a `read.md` and a `quiz.ts`. Run the quizzes with `bun book1` to `bun book8`.

- [lessons/lesson1.ts](lessons/lesson1.ts): short exercises. Check them with `bun lesson1`
- [lessons/lesson1b.ts](lessons/lesson1b.ts): every way to say "not" about one field. Check them with `bun lesson1b`
- [lessons/lesson2.ts](lessons/lesson2.ts): ten more at the same level. Check them with `bun lesson2`
- [lessons/lesson2b.ts](lessons/lesson2b.ts): every way to say "not" about a list. Check them with `bun lesson2b`
- [lessons/mongo.ts](lessons/mongo.ts): try any query. Run it with `bun mongo`
- [docs/MONGO.md](docs/MONGO.md): example queries to copy from

## For the interview

- [docs/INTERVIEW.md](docs/INTERVIEW.md): Clerkie's stack, process, and how to talk through a problem
- [docs/SOLUTIONS.md](docs/SOLUTIONS.md): all the answers, for afterwards
