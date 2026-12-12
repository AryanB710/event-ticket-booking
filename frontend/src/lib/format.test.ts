import { describe, expect, it } from 'vitest';
import type { TicketEvent } from '../api/types';
import { availability, formatDateTime, formatPrice, maxTicketsPerBooking } from './format';

const event = (overrides: Partial<TicketEvent> = {}): TicketEvent => ({
  id: 1,
  code: 'EVT',
  name: 'Event',
  venue: 'Venue',
  category: 'concert',
  description: null,
  startsAt: '2027-02-20T14:30:00.000Z',
  ticketPrice: 500,
  seatsAvailable: 100,
  ...overrides,
});

const now = new Date('2027-02-01T00:00:00.000Z');

describe('formatPrice', () => {
  it('formats whole rupees without decimals', () => {
    expect(formatPrice(1499)).toBe('₹1,499');
  });

  it('keeps paise when there are any', () => {
    expect(formatPrice(1499.5)).toBe('₹1,499.50');
  });

  it('shows free events as Free', () => {
    expect(formatPrice(0)).toBe('Free');
  });
});

describe('formatDateTime', () => {
  it('formats in the given time zone', () => {
    expect(formatDateTime('2027-02-20T14:30:00.000Z', 'Asia/Kolkata')).toBe(
      'Sat, 20 Feb, 2027, 8:00 pm',
    );
  });
});

describe('availability', () => {
  it('is available when plenty of seats are left', () => {
    expect(availability(event(), now)).toEqual({ status: 'available', label: '100 seats left' });
  });

  it('warns when only a few seats are left', () => {
    expect(availability(event({ seatsAvailable: 1 }), now)).toEqual({
      status: 'few-left',
      label: 'Only 1 seat left',
    });
  });

  it('is sold out with no seats', () => {
    expect(availability(event({ seatsAvailable: 0 }), now).status).toBe('sold-out');
  });

  it('is started once the start time is reached, even with seats left', () => {
    const started = availability(event({ startsAt: now.toISOString() }), now);
    expect(started).toEqual({ status: 'started', label: 'Already started' });
  });
});

describe('maxTicketsPerBooking', () => {
  it('is capped at 10', () => {
    expect(maxTicketsPerBooking(event({ seatsAvailable: 500 }))).toBe(10);
  });

  it('never exceeds the seats left', () => {
    expect(maxTicketsPerBooking(event({ seatsAvailable: 3 }))).toBe(3);
  });
});
