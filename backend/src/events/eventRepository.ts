import type { Db } from '../db/database';
import { toPaise, toRupees } from '../shared/money';
import type { Event, EventCategory } from './event';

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

  listUpcoming(now: Date): Event[] {
    const rows = this.db
      .prepare('SELECT * FROM events WHERE starts_at > ? ORDER BY starts_at, id')
      .all(now.toISOString()) as EventRow[];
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

  delete(id: number): void {
    this.db.prepare('DELETE FROM events WHERE id = ?').run(id);
  }
}
