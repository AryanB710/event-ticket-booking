import { assertNotStarted, hasStarted } from '../events/event';
import type { EventRepository } from '../events/eventRepository';
import type { Clock } from '../shared/clock';
import { ConflictError, ForbiddenError, NotFoundError, UnprocessableError } from '../shared/errors';
import { toPaise } from '../shared/money';
import type { Booking, BookingRecord } from './booking';
import type { BookingRepository } from './bookingRepository';

/** Runs a function inside a database transaction. */
export type Transaction = <T>(work: () => T) => T;

export interface BookingResult {
  booking: Booking;
  /** True when an earlier request with the same idempotency key already made this booking. */
  replayed: boolean;
}

export class BookingService {
  constructor(
    private readonly bookings: BookingRepository,
    private readonly events: EventRepository,
    private readonly clock: Clock,
    private readonly inTransaction: Transaction,
  ) {}

  book(userId: number, eventId: number, tickets: number, idempotencyKey?: string): BookingResult {
    return this.inTransaction(() => {
      const now = this.clock.now();
      if (idempotencyKey) {
        const earlier = this.bookings.findByIdempotencyKey(userId, idempotencyKey);
        if (earlier) {
          if (earlier.event.id !== eventId || earlier.tickets !== tickets) {
            throw new UnprocessableError(
              'IDEMPOTENCY_KEY_REUSED',
              'This Idempotency-Key was already used for a different booking',
            );
          }
          return { booking: this.present(earlier, now), replayed: true };
        }
      }

      const event = this.events.findById(eventId);
      if (!event) throw new NotFoundError(`Event ${eventId} not found`);
      assertNotStarted(event, now);

      if (!this.events.reserveSeats(eventId, tickets)) {
        throw notEnoughSeats(this.events.findById(eventId)?.seatsAvailable ?? 0);
      }

      const record = this.bookings.create({
        userId,
        eventId,
        tickets,
        unitPricePaise: toPaise(event.ticketPrice),
        bookedAt: now,
        idempotencyKey,
      });
      return { booking: this.present(record, now), replayed: false };
    });
  }

  listForUser(userId: number): Booking[] {
    const now = this.clock.now();
    return this.bookings.listForUser(userId).map((record) => this.present(record, now));
  }

  cancel(userId: number, bookingId: number): Booking {
    return this.inTransaction(() => {
      const now = this.clock.now();
      const booking = this.bookings.findById(bookingId);
      if (!booking) throw new NotFoundError(`Booking ${bookingId} not found`);
      if (booking.userId !== userId) {
        throw new ForbiddenError('You can only cancel your own bookings');
      }
      assertNotStarted(booking.event, now);

      if (!this.bookings.markCancelled(bookingId, now)) {
        throw new ConflictError('ALREADY_CANCELLED', 'This booking is already cancelled');
      }
      this.events.releaseSeats(booking.event.id, booking.tickets);
      return this.present(this.bookings.findById(bookingId)!, now);
    });
  }

  private present({ userId: _userId, ...record }: BookingRecord, now: Date): Booking {
    return {
      ...record,
      canCancel: record.status === 'confirmed' && !hasStarted(record.event, now),
    };
  }
}

function notEnoughSeats(seatsLeft: number): ConflictError {
  if (seatsLeft === 0) return new ConflictError('SOLD_OUT', 'This event is sold out');
  const seats = seatsLeft === 1 ? 'seat' : 'seats';
  return new ConflictError('NOT_ENOUGH_SEATS', `Only ${seatsLeft} ${seats} left for this event`);
}
