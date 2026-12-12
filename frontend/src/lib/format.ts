import type { TicketEvent } from '../api/types';

const FEW_SEATS_THRESHOLD = 10;
const MAX_TICKETS_PER_BOOKING = 10;

export function formatPrice(amount: number): string {
  if (amount === 0) return 'Free';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/** Formats an ISO date in the viewer's time zone (or the one given, for tests). */
export function formatDateTime(iso: string, timeZone?: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone,
  }).format(new Date(iso));
}

export type AvailabilityStatus = 'available' | 'few-left' | 'sold-out' | 'started';

export function availability(
  event: Pick<TicketEvent, 'startsAt' | 'seatsAvailable'>,
  now: Date = new Date(),
): { status: AvailabilityStatus; label: string } {
  if (new Date(event.startsAt) <= now) return { status: 'started', label: 'Already started' };
  const seats = event.seatsAvailable;
  if (seats === 0) return { status: 'sold-out', label: 'Sold out' };
  const noun = seats === 1 ? 'seat' : 'seats';
  if (seats <= FEW_SEATS_THRESHOLD)
    return { status: 'few-left', label: `Only ${seats} ${noun} left` };
  return { status: 'available', label: `${seats} ${noun} left` };
}

export const canBook = (event: Pick<TicketEvent, 'startsAt' | 'seatsAvailable'>, now?: Date) => {
  const { status } = availability(event, now);
  return status === 'available' || status === 'few-left';
};

export const maxTicketsPerBooking = (event: Pick<TicketEvent, 'seatsAvailable'>) =>
  Math.min(event.seatsAvailable, MAX_TICKETS_PER_BOOKING);
