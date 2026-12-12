import { z } from 'zod';

// No coercion on purpose: "2" (a string) is rejected, as are 0, negatives and fractions.
export const bookTicketsSchema = z.object({
  tickets: z
    .number({ error: 'tickets must be a number' })
    .int('tickets must be a whole number')
    .min(1, 'tickets must be at least 1')
    .max(100, 'You can book at most 100 tickets at a time'),
});

export const bookingIdSchema = z.coerce
  .number({ error: 'Booking id must be a number' })
  .int()
  .positive('Booking id must be a positive number');
