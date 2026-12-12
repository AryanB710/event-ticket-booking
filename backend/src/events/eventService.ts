import type { Clock } from '../shared/clock';
import { ConflictError, NotFoundError, ValidationError } from '../shared/errors';
import { assertNotStarted, type Event } from './event';
import type { EventFields, EventRepository } from './eventRepository';
import type { CreateEventInput, SearchEventsInput, UpdateEventInput } from './eventSchemas';

export class EventService {
  constructor(
    private readonly events: EventRepository,
    private readonly clock: Clock,
  ) {}

  create(input: CreateEventInput): Event {
    this.assertInFuture(input.startsAt);
    this.assertCodeAvailable(input.code);
    const { seatsAvailable, ...rest } = input;
    return this.events.create(
      { ...rest, description: rest.description ?? null },
      seatsAvailable,
      this.clock.now(),
    );
  }

  listUpcoming(): Event[] {
    return this.search({});
  }

  search(filters: SearchEventsInput): Event[] {
    return this.events.search(filters, this.clock.now());
  }

  get(id: number): Event {
    const event = this.events.findById(id);
    if (!event) throw new NotFoundError(`Event ${id} not found`);
    return event;
  }

  update(id: number, changes: UpdateEventInput): Event {
    const existing = this.get(id);
    if (changes.startsAt) this.assertInFuture(changes.startsAt);
    if (changes.code) this.assertCodeAvailable(changes.code, id);

    const merged: EventFields = {
      code: existing.code,
      name: existing.name,
      venue: existing.venue,
      category: existing.category,
      description: existing.description,
      startsAt: new Date(existing.startsAt),
      ticketPrice: existing.ticketPrice,
      ...changes,
    };
    return this.events.update(id, merged, this.clock.now());
  }

  addSeats(id: number, seats: number): Event {
    const event = this.get(id);
    assertNotStarted(event, this.clock.now());
    this.events.releaseSeats(id, seats);
    return this.get(id);
  }

  delete(id: number): void {
    this.get(id);
    if (this.events.hasConfirmedBookings(id)) {
      throw new ConflictError(
        'EVENT_HAS_BOOKINGS',
        'This event has confirmed bookings. Cancel them before deleting the event.',
      );
    }
    this.events.delete(id);
  }

  private assertInFuture(startsAt: Date): void {
    if (startsAt <= this.clock.now()) {
      throw new ValidationError('Event date must be in the future', [
        { field: 'startsAt', message: 'Event date must be in the future' },
      ]);
    }
  }

  private assertCodeAvailable(code: string, ownId?: number): void {
    const owner = this.events.findByCode(code);
    if (owner && owner.id !== ownId) {
      throw new ConflictError('EVENT_CODE_TAKEN', `An event with code ${code} already exists`);
    }
  }
}
