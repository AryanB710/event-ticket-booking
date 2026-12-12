import type { Db } from '../db/database';
import type { EventCategory } from '../events/event';
import { toRupees } from '../shared/money';
import type { BookingRecord, BookingStatus } from './booking';

interface BookingRow {
  id: number;
  user_id: number;
  tickets: number;
  unit_price_paise: number;
  total_paise: number;
  status: BookingStatus;
  booked_at: string;
  cancelled_at: string | null;
  event_id: number;
  event_code: string;
  event_name: string;
  event_venue: string;
  event_category: EventCategory;
  event_starts_at: string;
}

const SELECT_WITH_EVENT = `
  SELECT b.*, e.code AS event_code, e.name AS event_name, e.venue AS event_venue,
         e.category AS event_category, e.starts_at AS event_starts_at
  FROM bookings b
  JOIN events e ON e.id = b.event_id`;

const toRecord = (row: BookingRow): BookingRecord => ({
  id: row.id,
  userId: row.user_id,
  tickets: row.tickets,
  unitPrice: toRupees(row.unit_price_paise),
  totalPrice: toRupees(row.total_paise),
  status: row.status,
  bookedAt: row.booked_at,
  cancelledAt: row.cancelled_at,
  event: {
    id: row.event_id,
    code: row.event_code,
    name: row.event_name,
    venue: row.event_venue,
    category: row.event_category,
    startsAt: row.event_starts_at,
  },
});

export class BookingRepository {
  constructor(private readonly db: Db) {}

  create(input: {
    userId: number;
    eventId: number;
    tickets: number;
    unitPricePaise: number;
    bookedAt: Date;
    idempotencyKey?: string;
  }): BookingRecord {
    const result = this.db
      .prepare(
        `INSERT INTO bookings (user_id, event_id, tickets, unit_price_paise, total_paise, status, booked_at, idempotency_key)
         VALUES (@userId, @eventId, @tickets, @unitPricePaise, @totalPaise, 'confirmed', @bookedAt, @idempotencyKey)`,
      )
      .run({
        ...input,
        totalPaise: input.unitPricePaise * input.tickets,
        bookedAt: input.bookedAt.toISOString(),
        idempotencyKey: input.idempotencyKey ?? null,
      });
    return this.findById(Number(result.lastInsertRowid))!;
  }

  findById(id: number): BookingRecord | undefined {
    const row = this.db.prepare(`${SELECT_WITH_EVENT} WHERE b.id = ?`).get(id) as
      BookingRow | undefined;
    return row && toRecord(row);
  }

  findByIdempotencyKey(userId: number, key: string): BookingRecord | undefined {
    const row = this.db
      .prepare(`${SELECT_WITH_EVENT} WHERE b.user_id = ? AND b.idempotency_key = ?`)
      .get(userId, key) as BookingRow | undefined;
    return row && toRecord(row);
  }

  listForUser(userId: number): BookingRecord[] {
    const rows = this.db
      .prepare(`${SELECT_WITH_EVENT} WHERE b.user_id = ? ORDER BY b.booked_at DESC, b.id DESC`)
      .all(userId) as BookingRow[];
    return rows.map(toRecord);
  }

  /** Returns false if the booking was not confirmed (e.g. already cancelled). */
  markCancelled(id: number, cancelledAt: Date): boolean {
    const result = this.db
      .prepare(
        "UPDATE bookings SET status = 'cancelled', cancelled_at = ? WHERE id = ? AND status = 'confirmed'",
      )
      .run(cancelledAt.toISOString(), id);
    return result.changes === 1;
  }
}
