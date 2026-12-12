# 6. SQLite rather than PostgreSQL

## Context

The kata asks for a real database. Reviewers should be able to clone the repo
and run it without installing a database server or Docker.

## Decision

Use SQLite through better-sqlite3, in WAL mode with foreign keys on. The SQL
avoids SQLite-only features, so moving to PostgreSQL means changing
`db/database.ts` and the repositories, not the services or tests.

## Consequences

- `npm install && npm run seed && npm run dev` is the whole setup.
- One writer at a time, and the database is a file. Hosting needs a persistent
  disk, or a move to PostgreSQL, where ADR 1's `UPDATE` works unchanged and
  ADR 2 becomes unnecessary.
