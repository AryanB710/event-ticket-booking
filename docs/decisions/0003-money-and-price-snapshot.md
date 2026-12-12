# 3. Store money as integer paise and snapshot the price on each booking

## Context

`0.1 + 0.2 !== 0.3` in JavaScript, and ₹1,499.50 × 3 should be exactly
₹4,498.50. Separately, an admin can change an event's price after people have
booked.

## Decision

- Prices are stored as `INTEGER` paise. The API accepts and returns rupees with
  at most two decimals, and conversion happens only at the edges (`shared/money.ts`).
- Each booking stores `unit_price_paise` and `total_paise` at booking time. A
  later price change doesn't alter what someone already paid.

## Consequences

- Totals are exact. The frontend works in paise when it previews a total.
- Bookings don't depend on the event's current price, which also makes refunds
  easy to add later.
