/**
 * The in-process concurrency test in bookings.test.ts can't prove much: Node runs
 * one request at a time, and better-sqlite3 is synchronous. Real deployments run
 * several server processes against one database, so this test forks separate
 * processes, each with its own connection to the same SQLite file, and lets them
 * all book the same event at once.
 */
import { fork } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { openDatabase } from '../src/db/database';
import { EventRepository } from '../src/events/eventRepository';

const WORKERS = 6;
const ATTEMPTS_EACH = 15;
const SEATS = 40;

let dir: string;
afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

function startWorker(dbPath: string, eventId: number, userId: number) {
  const child = fork(
    path.join(__dirname, 'helpers/bookingWorker.ts'),
    [dbPath, String(eventId), String(userId), String(ATTEMPTS_EACH)],
    { execArgv: ['--import', 'tsx'] },
  );
  const ready = new Promise<void>((resolve) => child.once('message', () => resolve()));
  const done = new Promise<string[]>((resolve, reject) => {
    child.on('message', (msg) => Array.isArray(msg) && resolve(msg as string[]));
    child.on('exit', (code) => code !== 0 && reject(new Error(`worker exited with ${code}`)));
  });
  return { child, ready, done };
}

describe('booking from several processes at once', () => {
  it('sells exactly the available seats with no errors other than sold out', async () => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ticketly-race-'));
    const dbPath = path.join(dir, 'race.db');
    const db = openDatabase(dbPath);
    const userId = Number(
      db
        .prepare(
          "INSERT INTO users (name, email, password_hash, role, created_at) VALUES ('U', 'u@x.com', 'x', 'user', ?)",
        )
        .run(new Date().toISOString()).lastInsertRowid,
    );
    const eventId = new EventRepository(db).create(
      {
        code: 'RACE',
        name: 'Race',
        venue: 'Hall',
        category: 'other',
        description: null,
        startsAt: new Date(Date.now() + 86_400_000),
        ticketPrice: 100,
      },
      SEATS,
      new Date(),
    ).id;

    const workers = Array.from({ length: WORKERS }, () => startWorker(dbPath, eventId, userId));
    await Promise.all(workers.map((w) => w.ready));
    workers.forEach((w) => w.child.send('go'));
    const outcomes = (await Promise.all(workers.map((w) => w.done))).flat();

    const counts = outcomes.reduce<Record<string, number>>((acc, o) => {
      acc[o] = (acc[o] ?? 0) + 1;
      return acc;
    }, {});
    expect(
      Object.keys(counts).filter((o) => o !== 'ok' && o !== 'SOLD_OUT'),
      JSON.stringify(counts),
    ).toEqual([]);
    expect(counts.ok).toBe(SEATS);

    const row = db
      .prepare(
        "SELECT seats_available AS seats, (SELECT COUNT(*) FROM bookings WHERE status = 'confirmed') AS sold FROM events WHERE id = ?",
      )
      .get(eventId) as { seats: number; sold: number };
    expect(row).toEqual({ seats: 0, sold: SEATS });
    db.close();
  }, 30_000);
});
