# Decision records

Short notes on the choices that shape this codebase: the context, what was
decided, what else was considered, and what it costs. Format loosely follows
Michael Nygard's Architecture Decision Records.

| # | Decision | Status |
| - | -------- | ------ |
| 1 | [Reserve seats with one conditional UPDATE](0001-atomic-seat-reservation.md) | Accepted |
| 2 | [Take the write lock at the start of booking transactions](0002-immediate-write-transactions.md) | Accepted (found by a failing test) |
| 3 | [Store money as integer paise and snapshot the price on each booking](0003-money-and-price-snapshot.md) | Accepted |
| 4 | [Make bookings idempotent with a client-supplied key](0004-idempotent-bookings.md) | Accepted |
| 5 | [Test through the HTTP API, with properties and real processes for the hard parts](0005-testing-strategy.md) | Accepted |
| 6 | [SQLite rather than PostgreSQL](0006-sqlite.md) | Accepted, revisit for deployment |
