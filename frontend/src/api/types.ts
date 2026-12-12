export type Role = 'user' | 'admin';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export const EVENT_CATEGORIES = [
  'concert',
  'conference',
  'sports',
  'theatre',
  'comedy',
  'other',
] as const;

export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export interface TicketEvent {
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

export interface Booking {
  id: number;
  tickets: number;
  unitPrice: number;
  totalPrice: number;
  status: 'confirmed' | 'cancelled';
  bookedAt: string;
  cancelledAt: string | null;
  canCancel: boolean;
  event: Pick<TicketEvent, 'id' | 'code' | 'name' | 'venue' | 'category' | 'startsAt'>;
}

export interface EventFilters {
  name?: string;
  venue?: string;
  category?: EventCategory | '';
  from?: string;
  to?: string;
  minPrice?: string;
  maxPrice?: string;
}
