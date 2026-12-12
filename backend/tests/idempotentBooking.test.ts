/**
 * A user double-clicks "Book", or the network drops the response and the
 * browser retries. Without protection that charges them twice. Clients can send
 * an Idempotency-Key header; repeating a request with the same key returns the
 * original booking instead of creating another one.
 */
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { adminToken, bearer, userToken } from './helpers/auth';
import { createEvent } from './helpers/events';
import { buildTestApp } from './helpers/testApp';

let ctx: ReturnType<typeof buildTestApp> & { admin: string; user: string; eventId: number };

beforeEach(async () => {
  const built = buildTestApp();
  const admin = await adminToken(built.app, built.db);
  const event = await createEvent(built.app, admin, { seatsAvailable: 10 });
  ctx = { ...built, admin, user: await userToken(built.app), eventId: event.id };
});

const book = (key: string | undefined, tickets = 2, token = ctx.user, eventId = ctx.eventId) => {
  const req = request(ctx.app).post(`/api/events/${eventId}/book`).set(bearer(token));
  if (key !== undefined) req.set('Idempotency-Key', key);
  return req.send({ tickets });
};

const seats = async () =>
  (await request(ctx.app).get(`/api/events/${ctx.eventId}`).set(bearer(ctx.admin))).body.event
    .seatsAvailable;

describe('Idempotency-Key on POST /api/events/:id/book', () => {
  it('returns the original booking when the same request is retried', async () => {
    const first = await book('order-7f3a');
    const retry = await book('order-7f3a');

    expect(first.status).toBe(201);
    expect(retry.status).toBe(200);
    expect(retry.headers['idempotent-replayed']).toBe('true');
    expect(retry.body.booking).toEqual(first.body.booking);
    expect(await seats()).toBe(8);
  });

  it('replays even if the event sold out after the first request', async () => {
    await book('order-1', 10);
    const retry = await book('order-1', 10);

    expect(retry.status).toBe(200);
    expect(await seats()).toBe(0);
  });

  it('creates separate bookings for different keys', async () => {
    await book('order-a');
    await book('order-b');

    expect(await seats()).toBe(6);
  });

  it('rejects reusing a key for a different request', async () => {
    await book('order-1', 2);
    const res = await book('order-1', 3);

    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('IDEMPOTENCY_KEY_REUSED');
    expect(await seats()).toBe(8);
  });

  it('scopes keys to the user, so two users can use the same key', async () => {
    const other = await userToken(ctx.app);
    await book('same-key', 2);
    const res = await book('same-key', 2, other);

    expect(res.status).toBe(201);
    expect(await seats()).toBe(6);
  });

  it('does not store a key when the booking fails, so the retry can succeed', async () => {
    const failed = await book('order-x', 11);
    expect(failed.status).toBe(409);

    await request(ctx.app)
      .post(`/api/events/${ctx.eventId}/add-seats`)
      .set(bearer(ctx.admin))
      .send({ seats: 5 });
    const retry = await book('order-x', 11);

    expect(retry.status).toBe(201);
  });

  it('rejects malformed keys', async () => {
    const res = await book('x'.repeat(201));

    expect(res.status).toBe(400);
    expect(res.body.error.details[0].field).toBe('Idempotency-Key');
  });

  it('works as before without a key', async () => {
    await book(undefined);
    await book(undefined);

    expect(await seats()).toBe(6);
  });
});
