import { ConflictError } from '../shared/errors';

export const EVENT_CATEGORIES = [
  'concert',
  'conference',
  'sports',
  'theatre',
  'comedy',
  'other',
] as const;

export type EventCategory = (typeof EVENT_CATEGORIES)[number];

/** An event as exposed by the API (price in rupees, dates as ISO strings). */
export interface Event {
  id: number;
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  description: string | null;
  startsAt: string;
  ticketPrice: number;
  seatsAvailable: number;
}

export const hasStarted = (event: Pick<Event, 'startsAt'>, now: Date): boolean =>
  new Date(event.startsAt) <= now;

export function assertNotStarted(event: Pick<Event, 'startsAt'>, now: Date): void {
  if (hasStarted(event, now)) {
    throw new ConflictError('EVENT_STARTED', 'This event has already started');
  }
}
