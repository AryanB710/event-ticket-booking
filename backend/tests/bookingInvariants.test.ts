/**
 * Model-based property test.
 *
 * fast-check generates random sequences of book / cancel / add-seats / move-clock
 * operations from several users on a few events. Each operation runs against the
 * real services and against a tiny in-memory model of the rules. After every step
 * we check that both agree and that seats are never lost or invented:
 *
 *   seatsAvailable + confirmed tickets === initial seats + seats added
 *
 * When a rule breaks, fast-check shrinks the failure to the shortest sequence
 * that reproduces it.
 */
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { BookingRepository } from '../src/bookings/bookingRepository';
import { BookingService } from '../src/bookings/bookingService';
import { openDatabase, writeTransaction } from '../src/db/database';
import { EventRepository } from '../src/events/eventRepository';
import { EventService } from '../src/events/eventService';
import { AppError } from '../src/shared/errors';
import { FixedClock } from './helpers/testApp';

const NOW = new Date('2027-01-15T10:00:00.000Z');
const USERS = 3;
const EVENTS = 2;
// Event i starts i+1 hours after NOW, so moving the clock starts them one by one.
const startOf = (i: number) => new Date(NOW.getTime() + (i + 1) * 3_600_000);

type Op =
  | { kind: 'book'; user: number; event: number; tickets: number }
  | { kind: 'cancel'; user: number; booking: number }
  | { kind: 'addSeats'; event: number; seats: number }
  | { kind: 'advance'; minutes: number };

const opArb: fc.Arbitrary<Op> = fc.oneof(
  {
    weight: 5,
    arbitrary: fc.record({
      kind: fc.constant('book' as const),
      user: fc.nat(USERS - 1),
      event: fc.nat(EVENTS - 1),
      tickets: fc.integer({ min: 1, max: 6 }),
    }),
  },
  {
    weight: 3,
    arbitrary: fc.record({
      kind: fc.constant('cancel' as const),
      user: fc.nat(USERS - 1),
      booking: fc.nat(15),
    }),
  },
  {
    weight: 1,
    arbitrary: fc.record({
      kind: fc.constant('addSeats' as const),
      event: fc.nat(EVENTS - 1),
      seats: fc.integer({ min: 1, max: 5 }),
    }),
  },
  {
    weight: 1,
    arbitrary: fc.record({
      kind: fc.constant('advance' as const),
      minutes: fc.integer({ min: 1, max: 50 }),
    }),
  },
);

function setup(initialSeats: number[]) {
  const db = openDatabase(':memory:');
  const clock = new FixedClock(NOW);
  const eventRepo = new EventRepository(db);
  const events = new EventService(eventRepo, clock);
  const bookings = new BookingService(
    new BookingRepository(db),
    eventRepo,
    clock,
    writeTransaction(db),
  );
  const insertUser = db.prepare(
    "INSERT INTO users (name, email, password_hash, role, created_at) VALUES (?, ?, 'x', 'user', ?)",
  );
  const userIds = Array.from({ length: USERS }, (_, i) =>
    Number(insertUser.run(`U${i}`, `u${i}@example.com`, NOW.toISOString()).lastInsertRowid),
  );
  const eventIds = initialSeats.map(
    (seats, i) =>
      events.create({
        code: `EV-${i}`,
        name: `Event ${i}`,
        venue: 'Hall',
        category: 'other',
        startsAt: startOf(i),
        ticketPrice: 100,
        seatsAvailable: seats,
      }).id,
  );
  return { db, clock, events, bookings, userIds, eventIds };
}

/** Runs an operation and returns 'ok' or the error code, so outcomes can be compared. */
function outcome(fn: () => unknown): string {
  try {
    fn();
    return 'ok';
  } catch (error) {
    if (error instanceof AppError) return error.code;
    throw error;
  }
}

describe('booking invariants (property-based)', () => {
  it('never loses, invents or oversells seats, and matches a simple model of the rules', () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer({ min: 0, max: 8 }), { minLength: EVENTS, maxLength: EVENTS }),
        fc.array(opArb, { maxLength: 40 }),
        (initialSeats, ops) => {
          const sut = setup(initialSeats);
          const model = {
            now: NOW.getTime(),
            seats: [...initialSeats],
            capacity: [...initialSeats],
            bookings: [] as {
              id: number;
              user: number;
              event: number;
              tickets: number;
              cancelled: boolean;
            }[],
          };
          const started = (event: number) => model.now >= startOf(event).getTime();

          for (const op of ops) {
            let expected: string;
            let actual: string;

            switch (op.kind) {
              case 'book': {
                expected = started(op.event)
                  ? 'EVENT_STARTED'
                  : model.seats[op.event]! >= op.tickets
                    ? 'ok'
                    : model.seats[op.event] === 0
                      ? 'SOLD_OUT'
                      : 'NOT_ENOUGH_SEATS';
                let id = 0;
                actual = outcome(() => {
                  id = sut.bookings.book(
                    sut.userIds[op.user]!,
                    sut.eventIds[op.event]!,
                    op.tickets,
                  ).id;
                });
                if (expected === 'ok') {
                  model.seats[op.event]! -= op.tickets;
                  model.bookings.push({
                    id,
                    user: op.user,
                    event: op.event,
                    tickets: op.tickets,
                    cancelled: false,
                  });
                }
                break;
              }
              case 'cancel': {
                const booking = model.bookings[op.booking];
                if (!booking) continue;
                expected =
                  booking.user !== op.user
                    ? 'FORBIDDEN'
                    : started(booking.event)
                      ? 'EVENT_STARTED'
                      : booking.cancelled
                        ? 'ALREADY_CANCELLED'
                        : 'ok';
                actual = outcome(() => sut.bookings.cancel(sut.userIds[op.user]!, booking.id));
                if (expected === 'ok') {
                  booking.cancelled = true;
                  model.seats[booking.event]! += booking.tickets;
                }
                break;
              }
              case 'addSeats': {
                expected = started(op.event) ? 'EVENT_STARTED' : 'ok';
                actual = outcome(() => sut.events.addSeats(sut.eventIds[op.event]!, op.seats));
                if (expected === 'ok') {
                  model.seats[op.event]! += op.seats;
                  model.capacity[op.event]! += op.seats;
                }
                break;
              }
              case 'advance': {
                model.now += op.minutes * 60_000;
                sut.clock.set(new Date(model.now));
                expected = actual = 'ok';
                break;
              }
            }

            expect(actual, JSON.stringify(op)).toBe(expected);

            sut.eventIds.forEach((eventId, i) => {
              const row = sut.db
                .prepare(
                  `SELECT e.seats_available AS seats,
                          COALESCE(SUM(CASE WHEN b.status = 'confirmed' THEN b.tickets END), 0) AS sold
                     FROM events e LEFT JOIN bookings b ON b.event_id = e.id
                    WHERE e.id = ? GROUP BY e.id`,
                )
                .get(eventId) as { seats: number; sold: number };
              expect(row.seats).toBeGreaterThanOrEqual(0);
              expect(row.seats).toBe(model.seats[i]);
              expect(row.seats + row.sold).toBe(model.capacity[i]);
            });
          }
          sut.db.close();
        },
      ),
      { numRuns: 300 },
    );
  });
});
