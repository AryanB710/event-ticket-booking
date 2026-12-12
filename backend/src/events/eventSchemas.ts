import { z } from 'zod';
import { hasAtMostTwoDecimals } from '../shared/money';
import { EVENT_CATEGORIES } from './event';

const code = z
  .string({ error: 'Code is required' })
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9-]{2,30}$/, 'Code must be 2-30 letters, digits or dashes');

const text = (field: string, max: number) =>
  z
    .string({ error: `${field} is required` })
    .trim()
    .min(1, `${field} is required`)
    .max(max);

const startsAt = z.iso
  .datetime({ offset: true, error: 'startsAt must be an ISO-8601 date-time' })
  .transform((value) => new Date(value));

const ticketPrice = z
  .number({ error: 'ticketPrice must be a number' })
  .min(0, 'ticketPrice cannot be negative')
  .max(1_000_000)
  .refine(hasAtMostTwoDecimals, 'ticketPrice can have at most 2 decimal places');

const fields = {
  code,
  name: text('Name', 120),
  venue: text('Venue', 200),
  category: z.enum(EVENT_CATEGORIES, {
    error: `category must be one of: ${EVENT_CATEGORIES.join(', ')}`,
  }),
  description: z.string().trim().max(2000).nullable().optional(),
  startsAt,
  ticketPrice,
};

export const createEventSchema = z.object({
  ...fields,
  seatsAvailable: z
    .number({ error: 'seatsAvailable must be a number' })
    .int('seatsAvailable must be a whole number')
    .min(0, 'seatsAvailable cannot be negative')
    .max(1_000_000),
});

// Seats are deliberately not editable here: they only change through bookings,
// cancellations and add-seats, so an update can never overwrite sold tickets.
export const updateEventSchema = z
  .object(fields)
  .partial()
  .strict()
  .refine((input) => Object.keys(input).length > 0, 'Provide at least one field to update');

export const addSeatsSchema = z.object({
  seats: z
    .number({ error: 'seats must be a number' })
    .int('seats must be a whole number')
    .min(1, 'seats must be at least 1')
    .max(100_000),
});

export const eventIdSchema = z.coerce
  .number({ error: 'Event id must be a number' })
  .int()
  .positive('Event id must be a positive number');

/** A plain date (YYYY-MM-DD) covers the whole UTC day; a date-time is used as given. */
const dateBound = (edge: 'start' | 'end') =>
  z
    .union([z.iso.date(), z.iso.datetime({ offset: true })], {
      error: 'Must be a date (YYYY-MM-DD) or ISO-8601 date-time',
    })
    .transform((value) =>
      value.length === 10
        ? new Date(`${value}T${edge === 'start' ? '00:00:00.000' : '23:59:59.999'}Z`)
        : new Date(value),
    );

const price = z.coerce.number({ error: 'Price must be a number' }).min(0);

export const searchEventsSchema = z
  .object({
    name: z.string().trim().min(1).max(120).optional(),
    venue: z.string().trim().min(1).max(200).optional(),
    category: fields.category.optional(),
    from: dateBound('start').optional(),
    to: dateBound('end').optional(),
    minPrice: price.optional(),
    maxPrice: price.optional(),
  })
  .refine((q) => !q.from || !q.to || q.from <= q.to, {
    message: '"from" must be on or before "to"',
    path: ['from'],
  })
  .refine((q) => q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice, {
    message: 'minPrice must be less than or equal to maxPrice',
    path: ['minPrice'],
  });

export type SearchEventsInput = z.infer<typeof searchEventsSchema>;
export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
