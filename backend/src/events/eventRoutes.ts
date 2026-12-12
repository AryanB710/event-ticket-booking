import { Router, type RequestHandler } from 'express';
import { requireAdmin } from '../middleware/auth';
import { parseInput } from '../shared/validation';
import {
  addSeatsSchema,
  createEventSchema,
  eventIdSchema,
  searchEventsSchema,
  updateEventSchema,
} from './eventSchemas';
import type { EventService } from './eventService';

export function eventRoutes(events: EventService, authenticate: RequestHandler): Router {
  const router = Router();
  router.use(authenticate);

  router.get('/', (_req, res) => {
    res.json({ events: events.listUpcoming() });
  });

  // Must be registered before '/:id', otherwise "search" is treated as an id.
  router.get('/search', (req, res) => {
    res.json({ events: events.search(parseInput(searchEventsSchema, req.query)) });
  });

  router.get('/:id', (req, res) => {
    res.json({ event: events.get(parseInput(eventIdSchema, req.params.id)) });
  });

  router.post('/', requireAdmin, (req, res) => {
    const event = events.create(parseInput(createEventSchema, req.body));
    res.status(201).json({ event });
  });

  router.put('/:id', requireAdmin, (req, res) => {
    const id = parseInput(eventIdSchema, req.params.id);
    res.json({ event: events.update(id, parseInput(updateEventSchema, req.body)) });
  });

  router.post('/:id/add-seats', requireAdmin, (req, res) => {
    const id = parseInput(eventIdSchema, req.params.id);
    const { seats } = parseInput(addSeatsSchema, req.body);
    res.json({ event: events.addSeats(id, seats) });
  });

  router.delete('/:id', requireAdmin, (req, res) => {
    events.delete(parseInput(eventIdSchema, req.params.id));
    res.status(204).end();
  });

  return router;
}
