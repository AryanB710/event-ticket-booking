/**
 * Database schema. Money is stored as integer paise to avoid floating point
 * rounding; timestamps are ISO-8601 strings in UTC so they sort correctly.
 */
export const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT    NOT NULL,
  email         TEXT    NOT NULL UNIQUE,
  password_hash TEXT    NOT NULL,
  role          TEXT    NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at    TEXT    NOT NULL
);

CREATE TABLE IF NOT EXISTS events (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  code            TEXT    NOT NULL UNIQUE,
  name            TEXT    NOT NULL,
  venue           TEXT    NOT NULL,
  category        TEXT    NOT NULL,
  description     TEXT,
  starts_at       TEXT    NOT NULL,
  price_paise     INTEGER NOT NULL CHECK (price_paise >= 0),
  seats_available INTEGER NOT NULL CHECK (seats_available >= 0),
  created_at      TEXT    NOT NULL,
  updated_at      TEXT    NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_events_starts_at ON events (starts_at);

CREATE TABLE IF NOT EXISTS bookings (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id          INTEGER NOT NULL REFERENCES users (id),
  event_id         INTEGER NOT NULL REFERENCES events (id) ON DELETE CASCADE,
  tickets          INTEGER NOT NULL CHECK (tickets >= 1),
  unit_price_paise INTEGER NOT NULL CHECK (unit_price_paise >= 0),
  total_paise      INTEGER NOT NULL CHECK (total_paise >= 0),
  status           TEXT    NOT NULL CHECK (status IN ('confirmed', 'cancelled')),
  booked_at        TEXT    NOT NULL,
  cancelled_at     TEXT,
  -- Optional client-supplied key that makes retried booking requests safe.
  idempotency_key  TEXT
);

CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings (user_id, booked_at);
CREATE INDEX IF NOT EXISTS idx_bookings_event ON bookings (event_id, status);
`;
