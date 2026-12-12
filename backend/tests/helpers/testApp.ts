import { createApp } from '../../src/app';
import { openDatabase } from '../../src/db/database';
import type { Clock } from '../../src/shared/clock';

export const DEFAULT_NOW = new Date('2027-01-15T10:00:00.000Z');

/** A clock the tests can move around, so time-based rules are deterministic. */
export class FixedClock implements Clock {
  constructor(private current: Date) {}

  now(): Date {
    return new Date(this.current);
  }

  set(date: Date): void {
    this.current = date;
  }
}

export function buildTestApp(options: { now?: Date } = {}) {
  const db = openDatabase(':memory:');
  const clock = new FixedClock(options.now ?? DEFAULT_NOW);
  const app = createApp({
    db,
    clock,
    auth: { jwtSecret: 'test-secret-at-least-16', jwtExpiresIn: '1h', passwordHashRounds: 4 },
  });
  return { app, db, clock };
}
