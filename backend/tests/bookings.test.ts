import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { adminToken, bearer, userToken } from './helpers/auth';
import { createEvent } from './helpers/events';
import { buildTestApp, DEFAULT_NOW } from './helpers/testApp';

type Ctx = ReturnType<typeof buildTestApp> & { admin: string; user: string };
let ctx: Ctx;

beforeEach(async () => {
  const built = buildTestApp();
  ctx = {
    ...built,
    admin: await adminToken(built.app, built.db),
    user: await userToken(built.app),
  };
});

const book = (eventId: number, body: unknown, token = ctx.user) =>
  request(ctx.app)
    .post(`/api/events/${eventId}/book`)
    .set(bearer(token))
    .send(body as object);

const seatsOf = async (eventId: number) =>
  (await request(ctx.app).get(`/api/events/${eventId}`).set(bearer(ctx.admin))).body.event
    .seatsAvailable;

const myBookings = async (token = ctx.user) =>
  (await request(ctx.app).get('/api/bookings/me').set(bearer(token))).body.bookings;

describe('POST /api/events/:id/book', () => {
  it('books tickets, stores the total and reduces the seats', async () => {
    const event = await createEvent(ctx.app, ctx.admin, {
      ticketPrice: 1499.5,
      seatsAvailable: 10,
    });

    const res = await book(event.id, { tickets: 2 });

    expect(res.status).toBe(201);
    expect(res.body.booking).toEqual({
      id: expect.any(Number),
      tickets: 2,
      unitPrice: 1499.5,
      totalPrice: 2999,
      status: 'confirmed',
      bookedAt: DEFAULT_NOW.toISOString(),
      cancelledAt: null,
      canCancel: true,
      event: {
        id: event.id,
        code: event.code,
        name: event.name,
        venue: event.venue,
        category: event.category,
        startsAt: event.startsAt,
      },
    });
    expect(await seatsOf(event.id)).toBe(8);
  });

  it.each([
    ['zero tickets', { tickets: 0 }],
    ['negative tickets', { tickets: -1 }],
    ['fractional tickets', { tickets: 2.5 }],
    ['tickets as a string', { tickets: '2' }],
    ['null tickets', { tickets: null }],
    ['a missing ticket count', {}],
  ])('rejects %s and leaves the seats unchanged', async (_label, body) => {
    const event = await createEvent(ctx.app, ctx.admin, { seatsAvailable: 10 });

    const res = await book(event.id, body);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('rejects booking more tickets than are available', async () => {
    const event = await createEvent(ctx.app, ctx.admin, { seatsAvailable: 3 });

    const res = await book(event.id, { tickets: 4 });

    expect(res.status).toBe(409);
    expect(res.body.error).toEqual({
      code: 'NOT_ENOUGH_SEATS',
      message: 'Only 3 seats left for this event',
    });
    expect(await seatsOf(event.id)).toBe(3);
  });

  it('allows booking the last seats, after which the event is sold out', async () => {
    const event = await createEvent(ctx.app, ctx.admin, { seatsAvailable: 2 });

    const first = await book(event.id, { tickets: 2 });
    const second = await book(event.id, { tickets: 1 });

    expect(first.status).toBe(201);
    expect(second.status).toBe(409);
    expect(second.body.error).toEqual({ code: 'SOLD_OUT', message: 'This event is sold out' });
    expect(await seatsOf(event.id)).toBe(0);
  });

  it('never oversells when many bookings arrive at once', async () => {
    const event = await createEvent(ctx.app, ctx.admin, { seatsAvailable: 5 });
    const tokens = await Promise.all(Array.from({ length: 10 }, () => userToken(ctx.app)));

    const results = await Promise.all(tokens.map((token) => book(event.id, { tickets: 1 }, token)));

    expect(results.filter((r) => r.status === 201)).toHaveLength(5);
    expect(results.filter((r) => r.status === 409)).toHaveLength(5);
    expect(await seatsOf(event.id)).toBe(0);
  });

  it('rejects booking an event that has already started', async () => {
    const event = await createEvent(ctx.app, ctx.admin, { startsAt: '2027-01-20T10:00:00Z' });
    ctx.clock.set(new Date('2027-01-20T10:00:00Z'));

    const res = await book(event.id, { tickets: 1 });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EVENT_STARTED');
  });

  it('returns 404 for an unknown event', async () => {
    const res = await book(999, { tickets: 1 });
    expect(res.status).toBe(404);
  });

  it('requires authentication', async () => {
    const event = await createEvent(ctx.app, ctx.admin);
    const res = await request(ctx.app).post(`/api/events/${event.id}/book`).send({ tickets: 1 });
    expect(res.status).toBe(401);
  });

  it('keeps the price paid even if the event price changes later', async () => {
    const event = await createEvent(ctx.app, ctx.admin, { ticketPrice: 500 });
    await book(event.id, { tickets: 2 });

    await request(ctx.app)
      .put(`/api/events/${event.id}`)
      .set(bearer(ctx.admin))
      .send({ ticketPrice: 900 });

    const [booking] = await myBookings();
    expect(booking.unitPrice).toBe(500);
    expect(booking.totalPrice).toBe(1000);
  });
});

describe('POST /api/events/:id/add-seats', () => {
  const addSeats = (eventId: number, body: unknown, token = ctx.admin) =>
    request(ctx.app)
      .post(`/api/events/${eventId}/add-seats`)
      .set(bearer(token))
      .send(body as object);

  it('lets an admin add seats', async () => {
    const event = await createEvent(ctx.app, ctx.admin, { seatsAvailable: 10 });

    const res = await addSeats(event.id, { seats: 50 });

    expect(res.status).toBe(200);
    expect(res.body.event.seatsAvailable).toBe(60);
  });

  it('makes a sold-out event bookable again', async () => {
    const event = await createEvent(ctx.app, ctx.admin, { seatsAvailable: 1 });
    await book(event.id, { tickets: 1 });

    await addSeats(event.id, { seats: 5 });

    expect((await book(event.id, { tickets: 2 })).status).toBe(201);
  });

  it.each([[{ seats: 0 }], [{ seats: -5 }], [{ seats: 1.5 }], [{}]])('rejects %j', async (body) => {
    const event = await createEvent(ctx.app, ctx.admin, { seatsAvailable: 10 });

    const res = await addSeats(event.id, body);

    expect(res.status).toBe(400);
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('rejects adding seats to an event that has started', async () => {
    const event = await createEvent(ctx.app, ctx.admin, { startsAt: '2027-01-20T10:00:00Z' });
    ctx.clock.set(new Date('2027-01-21T00:00:00Z'));

    const res = await addSeats(event.id, { seats: 5 });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EVENT_STARTED');
  });

  it('is forbidden for regular users', async () => {
    const event = await createEvent(ctx.app, ctx.admin);
    expect((await addSeats(event.id, { seats: 5 }, ctx.user)).status).toBe(403);
  });

  it('returns 404 for an unknown event', async () => {
    expect((await addSeats(999, { seats: 5 })).status).toBe(404);
  });
});

describe('GET /api/bookings/me', () => {
  it("lists only the caller's bookings, newest first", async () => {
    const event = await createEvent(ctx.app, ctx.admin);
    const other = await userToken(ctx.app);
    await book(event.id, { tickets: 1 });
    ctx.clock.set(new Date('2027-01-15T11:00:00Z'));
    await book(event.id, { tickets: 3 });
    await book(event.id, { tickets: 2 }, other);

    const bookings = await myBookings();

    expect(bookings.map((b: { tickets: number }) => b.tickets)).toEqual([3, 1]);
  });

  it('marks bookings for events that have started as not cancellable', async () => {
    const event = await createEvent(ctx.app, ctx.admin, { startsAt: '2027-01-20T10:00:00Z' });
    await book(event.id, { tickets: 1 });
    ctx.clock.set(new Date('2027-01-20T10:00:00Z'));

    const [booking] = await myBookings();

    expect(booking.canCancel).toBe(false);
  });

  it('requires authentication', async () => {
    expect((await request(ctx.app).get('/api/bookings/me')).status).toBe(401);
  });
});

describe('POST /api/bookings/:id/cancel', () => {
  const cancel = (bookingId: number, token = ctx.user) =>
    request(ctx.app).post(`/api/bookings/${bookingId}/cancel`).set(bearer(token));

  it('cancels the booking and returns the seats', async () => {
    const event = await createEvent(ctx.app, ctx.admin, { seatsAvailable: 10 });
    const { body } = await book(event.id, { tickets: 4 });
    ctx.clock.set(new Date('2027-01-16T08:00:00Z'));

    const res = await cancel(body.booking.id);

    expect(res.status).toBe(200);
    expect(res.body.booking).toMatchObject({
      status: 'cancelled',
      cancelledAt: '2027-01-16T08:00:00.000Z',
      canCancel: false,
    });
    expect(await seatsOf(event.id)).toBe(10);
  });

  it("does not let another user cancel someone else's booking", async () => {
    const event = await createEvent(ctx.app, ctx.admin, { seatsAvailable: 10 });
    const { body } = await book(event.id, { tickets: 4 });
    const intruder = await userToken(ctx.app);

    const res = await cancel(body.booking.id, intruder);

    expect(res.status).toBe(403);
    expect(await seatsOf(event.id)).toBe(6);
  });

  it('cannot cancel the same booking twice', async () => {
    const event = await createEvent(ctx.app, ctx.admin, { seatsAvailable: 10 });
    const { body } = await book(event.id, { tickets: 4 });
    await cancel(body.booking.id);

    const res = await cancel(body.booking.id);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('ALREADY_CANCELLED');
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('cannot cancel once the event has started', async () => {
    const event = await createEvent(ctx.app, ctx.admin, {
      startsAt: '2027-01-20T10:00:00Z',
      seatsAvailable: 10,
    });
    const { body } = await book(event.id, { tickets: 4 });
    ctx.clock.set(new Date('2027-01-20T10:30:00Z'));

    const res = await cancel(body.booking.id);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EVENT_STARTED');
    expect(await seatsOf(event.id)).toBe(6);
  });

  it('returns 404 for an unknown booking', async () => {
    expect((await cancel(999)).status).toBe(404);
  });
});

describe('deleting an event that has bookings', () => {
  it('is blocked while there are confirmed bookings', async () => {
    const event = await createEvent(ctx.app, ctx.admin);
    await book(event.id, { tickets: 1 });

    const res = await request(ctx.app).delete(`/api/events/${event.id}`).set(bearer(ctx.admin));

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EVENT_HAS_BOOKINGS');
  });

  it('is allowed once every booking is cancelled', async () => {
    const event = await createEvent(ctx.app, ctx.admin);
    const { body } = await book(event.id, { tickets: 1 });
    await request(ctx.app).post(`/api/bookings/${body.booking.id}/cancel`).set(bearer(ctx.user));

    const res = await request(ctx.app).delete(`/api/events/${event.id}`).set(bearer(ctx.admin));

    expect(res.status).toBe(204);
  });
});
