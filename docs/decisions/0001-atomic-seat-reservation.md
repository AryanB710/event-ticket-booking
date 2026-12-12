# 1. Reserve seats with one conditional UPDATE

## Context

The obvious booking code reads the event, checks `seatsAvailable >= tickets`,
then writes `seatsAvailable - tickets`. Two requests for the last seats can both
pass the check before either writes, and the event is oversold.

## Decision

Check and decrement in one statement and treat "no row changed" as "not enough seats":

```sql
UPDATE events SET seats_available = seats_available - @seats
 WHERE id = @id AND seats_available >= @seats
```

A `CHECK (seats_available >= 0)` constraint backs it up, so even a bug elsewhere
can't store a negative count.

## Alternatives considered

- **Read, check, write inside a transaction.** Correct only if the isolation
  level stops the second reader. That depends on the database and is easy to
  break later.
- **`SELECT … FOR UPDATE`.** Doesn't exist in SQLite, and it holds a lock for
  longer than needed.
- **Optimistic versioning (a `version` column and retries).** More code for the
  same guarantee on a single row.

## Consequences

- The rule lives in one line of SQL that works the same on SQLite and PostgreSQL.
- After a failed reservation, the error message re-reads the seat count. That
  number can already be out of date, but it is only used for the message.
