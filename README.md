# Mini Fiber

A small debt-collection CRM for practising MongoDB and debugging. It's modelled on Clerkie's Fiber, using Next.js, Express, Mongoose and TypeScript.

You don't need Docker or a MongoDB install. It runs a real `mongod` with demo data, and resets it each time it starts.

## Run it

    bun run dev

This starts the database, the API and the web page. When it says it's ready, open http://localhost:4001. Press Ctrl+C to stop.

## Where to go

1. [lessons/lesson1.ts](lessons/lesson1.ts): short Mongo exercises, checked with `bun run lesson1`
2. [docs/MONGO.md](docs/MONGO.md): MongoDB for someone who knows SQL
3. [challenge/TICKETS.md](challenge/TICKETS.md): nine bugs to fix
4. [docs/INTERVIEW.md](docs/INTERVIEW.md): Clerkie's stack, process and how to talk through a problem
5. [docs/SOLUTIONS.md](docs/SOLUTIONS.md): answers, for afterwards

## Layout

    apps/api         working API
    apps/web         Next.js frontend
    challenge/api    broken copy of the API
    tests            one suite, run against either API

Run `bun install` once after cloning. `bun run test` checks the working API (not `bun test`, which starts Bun's own test runner instead of Vitest). `bun run challenge:test` checks yours.
