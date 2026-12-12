# 4. Make bookings idempotent with a client-supplied key

## Context

Booking is the one non-repeatable request that costs the user money. A
double-click, a retry after a timeout, or a mobile connection dropping after the
server committed all lead to the same request arriving twice. ADRs 1 and 2 make
each request correct on its own, but they can't tell a retry from a second
purchase.

## Decision

`POST /api/events/:id/book` accepts an optional `Idempotency-Key` header, the
same pattern payment APIs use.

- First request with a key: book as normal and store the key on the booking (201).
- Same user, same key, same event and ticket count: return the original booking
  (200, `Idempotent-Replayed: true`). This holds even if the event has sold out
  or started since.
- Same key, different event or ticket count: `422 IDEMPOTENCY_KEY_REUSED`.
- A failed booking stores nothing, so retrying the same key can still succeed.

Keys are unique per user (a partial unique index on `(user_id, idempotency_key)`).
The lookup runs inside the same `IMMEDIATE` transaction as the booking, so two
copies of a request can't both create a booking.

The frontend creates one key per intended booking. Retrying the same choice
reuses it; changing the ticket count creates a new one.

## Alternatives considered

- **Disable the button while submitting.** Already done, but it does nothing
  about network retries.
- **Reject duplicate bookings for the same user and event.** That blocks a
  legitimate second purchase, such as buying for a friend later.

## Consequences

- Keys are kept forever. A production system would expire them after about a day.
- The header is optional, so the kata's documented API is unchanged.
