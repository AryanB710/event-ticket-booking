import type { Db } from '../db/database';
import { toPaise, toRupees } from '../shared/money';
import type { Event, EventCategory } from './event';
import type { SearchEventsInput } from './eventSchemas';

interface EventRow {
  id: number;
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  description: string | null;
  starts_at: string;
  price_paise: number;
  seats_available: number;
}

export interface EventFields {
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  description: string | null;
  startsAt: Date;
  ticketPrice: number;
}

const toEvent = (row: EventRow): Event => ({
  id: row.id,
  code: row.code,
  name: row.name,
  venue: row.venue,
  category: row.category,
  description: row.description,
  startsAt: row.starts_at,
  ticketPrice: toRupees(row.price_paise),
  seatsAvailable: row.seats_available,
});

const toRow = (fields: EventFields) => ({
  code: fields.code,
  name: fields.name,
  venue: fields.venue,
  category: fields.category,
  description: fields.description,
  startsAt: fields.startsAt.toISOString(),
  pricePaise: toPaise(fields.ticketPrice),
});

export class EventRepository {
  constructor(private readonly db: Db) {}

  create(fields: EventFields, seatsAvailable: number, now: Date): Event {
    const result = this.db
      .prepare(
        `INSERT INTO events
           (code, name, venue, category, description, starts_at, price_paise, seats_available, created_at, updated_at)
         VALUES
           (@code, @name, @venue, @category, @description, @startsAt, @pricePaise, @seats, @now, @now)`,
      )
      .run({ ...toRow(fields), seats: seatsAvailable, now: now.toISOString() });
    return this.findById(Number(result.lastInsertRowid))!;
  }

  findById(id: number): Event | undefined {
    const row = this.db.prepare('SELECT * FROM events WHERE id = ?').get(id) as
      EventRow | undefined;
    return row && toEvent(row);
  }

  findByCode(code: string): Event | undefined {
    const row = this.db.prepare('SELECT * FROM events WHERE code = ?').get(code) as
      EventRow | undefined;
    return row && toEvent(row);
  }

  /** Upcoming events matching every filter that was provided. */
  search(filters: SearchEventsInput, now: Date): Event[] {
    const conditions = ['starts_at > @now'];
    const params: Record<string, string | number> = { now: now.toISOString() };

    if (filters.name) {
      conditions.push('instr(lower(name), lower(@name)) > 0');
      params.name = filters.name;
    }
    if (filters.venue) {
      conditions.push('instr(lower(venue), lower(@venue)) > 0');
      params.venue = filters.venue;
    }
    if (filters.category) {
      conditions.push('category = @category');
      params.category = filters.category;
    }
    if (filters.from) {
      conditions.push('starts_at >= @from');
      params.from = filters.from.toISOString();
    }
    if (filters.to) {
      conditions.push('starts_at <= @to');
      params.to = filters.to.toISOString();
    }
    if (filters.minPrice !== undefined) {
      conditions.push('price_paise >= @minPaise');
      params.minPaise = toPaise(filters.minPrice);
    }
    if (filters.maxPrice !== undefined) {
      conditions.push('price_paise <= @maxPaise');
      params.maxPaise = toPaise(filters.maxPrice);
    }

    const rows = this.db
      .prepare(`SELECT * FROM events WHERE ${conditions.join(' AND ')} ORDER BY starts_at, id`)
      .all(params) as EventRow[];
    return rows.map(toEvent);
  }

  update(id: number, fields: EventFields, now: Date): Event {
    this.db
      .prepare(
        `UPDATE events SET
           code = @code, name = @name, venue = @venue, category = @category,
           description = @description, starts_at = @startsAt, price_paise = @pricePaise,
           updated_at = @now
         WHERE id = @id`,
      )
      .run({ ...toRow(fields), id, now: now.toISOString() });
    return this.findById(id)!;
  }

  /**
   * Takes seats only if enough are left, in a single conditional UPDATE, so two
   * concurrent bookings can never both succeed for the last seats.
   */
  reserveSeats(id: number, seats: number): boolean {
    const result = this.db
      .prepare(
        'UPDATE events SET seats_available = seats_available - @seats WHERE id = @id AND seats_available >= @seats',
      )
      .run({ id, seats });
    return result.changes === 1;
  }

  releaseSeats(id: number, seats: number): void {
    this.db
      .prepare('UPDATE events SET seats_available = seats_available + @seats WHERE id = @id')
      .run({ id, seats });
  }

  hasConfirmedBookings(id: number): boolean {
    const row = this.db
      .prepare("SELECT 1 FROM bookings WHERE event_id = ? AND status = 'confirmed' LIMIT 1")
      .get(id);
    return row !== undefined;
  }

  delete(id: number): void {
    this.db.prepare('DELETE FROM events WHERE id = ?').run(id);
  }
}
