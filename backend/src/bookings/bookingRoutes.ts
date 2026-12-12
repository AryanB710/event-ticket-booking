import { Router, type RequestHandler } from 'express';
import { eventIdSchema } from '../events/eventSchemas';
import { currentUser } from '../middleware/auth';
import { parseInput } from '../shared/validation';
import { bookingIdSchema, bookTicketsSchema } from './bookingSchemas';
import type { BookingService } from './bookingService';

/** Mounted at /api: owns /events/:id/book and /bookings/*. */
export function bookingRoutes(bookings: BookingService, authenticate: RequestHandler): Router {
  const router = Router();

  router.post('/events/:id/book', authenticate, (req, res) => {
    const eventId = parseInput(eventIdSchema, req.params.id);
    const { tickets } = parseInput(bookTicketsSchema, req.body);
    res.status(201).json({ booking: bookings.book(currentUser(req).userId, eventId, tickets) });
  });

  router.get('/bookings/me', authenticate, (req, res) => {
    res.json({ bookings: bookings.listForUser(currentUser(req).userId) });
  });

  router.post('/bookings/:id/cancel', authenticate, (req, res) => {
    const bookingId = parseInput(bookingIdSchema, req.params.id);
    res.json({ booking: bookings.cancel(currentUser(req).userId, bookingId) });
  });

  return router;
}
