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
