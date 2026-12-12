import type { Express } from 'express';
import request from 'supertest';
import { bearer } from './auth';

let counter = 0;

export function eventInput(overrides: Record<string, unknown> = {}) {
  counter += 1;
  return {
    code: `EVT-${counter}`,
    name: 'Arijit Singh Live',
    venue: 'NSCI Dome, Mumbai',
    category: 'concert',
    startsAt: '2027-02-20T14:30:00.000Z',
    ticketPrice: 1499.5,
    seatsAvailable: 100,
    ...overrides,
  };
}

/** Creates an event through the API as the given admin and returns it. */
export async function createEvent(
  app: Express,
  adminTokenValue: string,
  overrides: Record<string, unknown> = {},
) {
  const res = await request(app)
    .post('/api/events')
    .set(bearer(adminTokenValue))
    .send(eventInput(overrides));
  if (res.status !== 201) {
    throw new Error(`createEvent failed: ${res.status} ${JSON.stringify(res.body)}`);
  }
  return res.body.event;
}
