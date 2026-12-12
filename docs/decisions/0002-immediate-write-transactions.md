# 2. Take the write lock at the start of booking transactions

## Context

ADR 1 makes overselling impossible. A test that forks six processes, each
booking against the same database file
([`multiProcessBooking.test.ts`](../../backend/tests/multiProcessBooking.test.ts)),
showed a different failure. About 80% of attempts threw `database is locked`
(HTTP 500) while seats were still available, so only about 17 of 40 seats sold.

The cause: better-sqlite3's `db.transaction()` issues a plain `BEGIN`, a
*deferred* transaction. Booking reads the event first, so the transaction starts
as a reader. When it then writes and another process has committed in between,
SQLite cannot upgrade its stale snapshot. It returns `SQLITE_BUSY` at once
instead of waiting, because waiting could deadlock.

The earlier in-process "10 parallel bookings" test could never show this. One
Node process with a synchronous driver runs the requests one after another.

## Decision

Booking and cancelling run in `BEGIN IMMEDIATE` transactions
(`writeTransaction()` in `db/database.ts`), and connections set `busy_timeout`.
The write lock is taken before the first read, so competing writers queue
instead of failing.

## Alternatives considered

- **Retry on `SQLITE_BUSY`.** Works, but hides the cause and adds jitter and
  retry logic.
- **Run only one server process.** True today, but a deployment that scales to
  two instances would break with no warning.

## Consequences

- The race test sells exactly 40 of 40 seats, with `SOLD_OUT` as the only error.
- Writes are serialised. SQLite allows only one writer anyway, and each booking
  transaction takes well under a millisecond.
