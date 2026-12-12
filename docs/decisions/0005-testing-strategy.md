# 5. Test through the HTTP API, with properties and real processes for the hard parts

## Decision

1. **API-level tests are the default** (Vitest + Supertest, a fresh in-memory
   database for each test). They test behaviour, not internals, so refactoring
   the layers doesn't break them.
2. **Time is injected** (`Clock`, with `FixedClock` in tests), so "the event has
   started" is tested at the exact boundary rather than with sleeps.
3. **A model-based property test**
   ([`bookingInvariants.test.ts`](../../backend/tests/bookingInvariants.test.ts))
   runs random sequences of book, cancel, add-seats and clock moves against the
   real services and against a small model of the rules. After every step it
   checks that the two agree and that
   `seats_available + confirmed tickets = initial seats + seats added`.
   I checked that it catches bugs: making cancel return one extra seat fails it,
   and fast-check shrinks the failure to "book 1 ticket, cancel it".
4. **A multi-process race test** for concurrency (see ADR 2). In-process
   "parallel" tests are serialised by Node and prove little.
5. **Frontend tests** cover behaviour that is easy to get wrong: formatting,
   when the Book button is disabled, the booking dialog's limits and
   idempotency key, form validation, and the API client's error mapping.

## Consequences

- The property and race tests found a real bug (ADR 2) that more example-based
  tests would have missed.
- The frontend pages have no tests. With more time I'd add a Playwright test
  for the booking flow.
