import { apiRequest } from './client';
import type { Booking, EventFilters, TicketEvent, User } from './types';

interface AuthResponse {
  token: string;
  user: User;
}

export type EventInput = Omit<TicketEvent, 'id' | 'seatsAvailable'> & { seatsAvailable?: number };

export const authApi = {
  register: (body: { name: string; email: string; password: string }) =>
    apiRequest<AuthResponse>('/auth/register', { method: 'POST', body }),
  login: (body: { email: string; password: string }) =>
    apiRequest<AuthResponse>('/auth/login', { method: 'POST', body }),
  me: () => apiRequest<{ user: User }>('/auth/me').then((r) => r.user),
};

/** Turns a local YYYY-MM-DD into the start or end of that day in the viewer's time zone. */
const localDayBound = (day: string | undefined, edge: 'start' | 'end') =>
  day
    ? new Date(`${day}T${edge === 'start' ? '00:00:00' : '23:59:59.999'}`).toISOString()
    : undefined;

export const hasActiveFilters = (filters: EventFilters) =>
  Object.values(filters).some((value) => value !== undefined && value !== '');

export const eventsApi = {
  list: () => apiRequest<{ events: TicketEvent[] }>('/events').then((r) => r.events),
  search: (filters: EventFilters) =>
    apiRequest<{ events: TicketEvent[] }>('/events/search', {
      query: {
        name: filters.name?.trim(),
        venue: filters.venue?.trim(),
        category: filters.category || undefined,
        from: localDayBound(filters.from, 'start'),
        to: localDayBound(filters.to, 'end'),
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
      },
    }).then((r) => r.events),
  create: (body: EventInput) =>
    apiRequest<{ event: TicketEvent }>('/events', { method: 'POST', body }).then((r) => r.event),
  update: (id: number, body: Partial<EventInput>) =>
    apiRequest<{ event: TicketEvent }>(`/events/${id}`, { method: 'PUT', body }).then(
      (r) => r.event,
    ),
  remove: (id: number) => apiRequest<void>(`/events/${id}`, { method: 'DELETE' }),
  addSeats: (id: number, seats: number) =>
    apiRequest<{ event: TicketEvent }>(`/events/${id}/add-seats`, {
      method: 'POST',
      body: { seats },
    }).then((r) => r.event),
  /** The key makes retries safe: the server returns the first booking instead of booking twice. */
  book: (id: number, tickets: number, idempotencyKey: string) =>
    apiRequest<{ booking: Booking }>(`/events/${id}/book`, {
      method: 'POST',
      body: { tickets },
      headers: { 'Idempotency-Key': idempotencyKey },
    }).then((r) => r.booking),
};

export const bookingsApi = {
  mine: () => apiRequest<{ bookings: Booking[] }>('/bookings/me').then((r) => r.bookings),
  cancel: (id: number) =>
    apiRequest<{ booking: Booking }>(`/bookings/${id}/cancel`, { method: 'POST' }).then(
      (r) => r.booking,
    ),
};
