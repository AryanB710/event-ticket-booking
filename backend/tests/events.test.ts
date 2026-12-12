import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { adminToken, bearer, userToken } from './helpers/auth';
import { createEvent, eventInput } from './helpers/events';
import { buildTestApp } from './helpers/testApp';

type TestContext = ReturnType<typeof buildTestApp> & { admin: string; user: string };

let ctx: TestContext;

beforeEach(async () => {
  const built = buildTestApp();
  ctx = {
    ...built,
    admin: await adminToken(built.app, built.db),
    user: await userToken(built.app),
  };
});

describe('POST /api/events', () => {
  it('lets an admin create an event', async () => {
    const input = eventInput({ code: 'arijit-27' });

    const res = await request(ctx.app).post('/api/events').set(bearer(ctx.admin)).send(input);

    expect(res.status).toBe(201);
    expect(res.body.event).toEqual({
      id: expect.any(Number),
      code: 'ARIJIT-27',
      name: input.name,
      venue: input.venue,
      category: 'concert',
      description: null,
      startsAt: '2027-02-20T14:30:00.000Z',
      ticketPrice: 1499.5,
      seatsAvailable: 100,
    });
  });

  it('requires authentication', async () => {
    const res = await request(ctx.app).post('/api/events').send(eventInput());
    expect(res.status).toBe(401);
  });

  it('is forbidden for regular users', async () => {
    const res = await request(ctx.app).post('/api/events').set(bearer(ctx.user)).send(eventInput());

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('rejects a duplicate event code, ignoring case', async () => {
    await createEvent(ctx.app, ctx.admin, { code: 'COLDPLAY-1' });

    const res = await request(ctx.app)
      .post('/api/events')
      .set(bearer(ctx.admin))
      .send(eventInput({ code: 'coldplay-1' }));

    expect(res.status).toBe(409);
    expect(res.body.error).toEqual({
      code: 'EVENT_CODE_TAKEN',
      message: 'An event with code COLDPLAY-1 already exists',
    });
  });

  it.each([
    ['an unknown category', { category: 'circus' }],
    ['a negative price', { ticketPrice: -1 }],
    ['a price with more than 2 decimals', { ticketPrice: 10.555 }],
    ['fractional seats', { seatsAvailable: 10.5 }],
    ['negative seats', { seatsAvailable: -5 }],
    ['an invalid date', { startsAt: 'next friday' }],
    ['a date in the past', { startsAt: '2027-01-01T00:00:00.000Z' }],
    ['a missing name', { name: '' }],
    ['a code with spaces', { code: 'BAD CODE' }],
  ])('rejects %s', async (_label, overrides) => {
    const res = await request(ctx.app)
      .post('/api/events')
      .set(bearer(ctx.admin))
      .send(eventInput(overrides));

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('GET /api/events', () => {
  it('lists only upcoming events, soonest first', async () => {
    await createEvent(ctx.app, ctx.admin, { code: 'LATER', startsAt: '2027-03-01T10:00:00Z' });
    await createEvent(ctx.app, ctx.admin, { code: 'SOON', startsAt: '2027-01-20T10:00:00Z' });
    await createEvent(ctx.app, ctx.admin, { code: 'PAST', startsAt: '2027-01-16T10:00:00Z' });
    ctx.clock.set(new Date('2027-01-18T00:00:00Z'));

    const res = await request(ctx.app).get('/api/events').set(bearer(ctx.user));

    expect(res.status).toBe(200);
    expect(res.body.events.map((e: { code: string }) => e.code)).toEqual(['SOON', 'LATER']);
  });

  it('requires authentication', async () => {
    const res = await request(ctx.app).get('/api/events');
    expect(res.status).toBe(401);
  });
});

describe('GET /api/events/:id', () => {
  it('returns a single event', async () => {
    const event = await createEvent(ctx.app, ctx.admin);

    const res = await request(ctx.app).get(`/api/events/${event.id}`).set(bearer(ctx.user));

    expect(res.status).toBe(200);
    expect(res.body.event).toEqual(event);
  });

  it('returns 404 for an unknown event', async () => {
    const res = await request(ctx.app).get('/api/events/999').set(bearer(ctx.user));
    expect(res.status).toBe(404);
  });

  it('returns 400 for a non-numeric id', async () => {
    const res = await request(ctx.app).get('/api/events/abc').set(bearer(ctx.user));
    expect(res.status).toBe(400);
  });
});

describe('PUT /api/events/:id', () => {
  it('lets an admin update some fields and keeps the rest', async () => {
    const event = await createEvent(ctx.app, ctx.admin);

    const res = await request(ctx.app)
      .put(`/api/events/${event.id}`)
      .set(bearer(ctx.admin))
      .send({ name: 'Arijit Singh - Extra Show', ticketPrice: 1999 });

    expect(res.status).toBe(200);
    expect(res.body.event).toEqual({
      ...event,
      name: 'Arijit Singh - Extra Show',
      ticketPrice: 1999,
    });
  });

  it('allows keeping the same code', async () => {
    const event = await createEvent(ctx.app, ctx.admin, { code: 'SAME' });

    const res = await request(ctx.app)
      .put(`/api/events/${event.id}`)
      .set(bearer(ctx.admin))
      .send({ code: 'same' });

    expect(res.status).toBe(200);
  });

  it("rejects taking another event's code", async () => {
    await createEvent(ctx.app, ctx.admin, { code: 'TAKEN' });
    const event = await createEvent(ctx.app, ctx.admin, { code: 'MINE' });

    const res = await request(ctx.app)
      .put(`/api/events/${event.id}`)
      .set(bearer(ctx.admin))
      .send({ code: 'TAKEN' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EVENT_CODE_TAKEN');
  });

  it('does not allow changing seats directly (use add-seats instead)', async () => {
    const event = await createEvent(ctx.app, ctx.admin);

    const res = await request(ctx.app)
      .put(`/api/events/${event.id}`)
      .set(bearer(ctx.admin))
      .send({ seatsAvailable: 5 });

    expect(res.status).toBe(400);
  });

  it('rejects an empty update', async () => {
    const event = await createEvent(ctx.app, ctx.admin);

    const res = await request(ctx.app)
      .put(`/api/events/${event.id}`)
      .set(bearer(ctx.admin))
      .send({});

    expect(res.status).toBe(400);
  });

  it('returns 404 for an unknown event', async () => {
    const res = await request(ctx.app)
      .put('/api/events/999')
      .set(bearer(ctx.admin))
      .send({ name: 'New name' });
    expect(res.status).toBe(404);
  });

  it('is forbidden for regular users', async () => {
    const event = await createEvent(ctx.app, ctx.admin);

    const res = await request(ctx.app)
      .put(`/api/events/${event.id}`)
      .set(bearer(ctx.user))
      .send({ name: 'Hacked' });

    expect(res.status).toBe(403);
  });
});

describe('DELETE /api/events/:id', () => {
  it('lets an admin delete an event', async () => {
    const event = await createEvent(ctx.app, ctx.admin);

    const res = await request(ctx.app).delete(`/api/events/${event.id}`).set(bearer(ctx.admin));
    const after = await request(ctx.app).get(`/api/events/${event.id}`).set(bearer(ctx.admin));

    expect(res.status).toBe(204);
    expect(after.status).toBe(404);
  });

  it('returns 404 for an unknown event', async () => {
    const res = await request(ctx.app).delete('/api/events/999').set(bearer(ctx.admin));
    expect(res.status).toBe(404);
  });

  it('is forbidden for regular users', async () => {
    const event = await createEvent(ctx.app, ctx.admin);

    const res = await request(ctx.app).delete(`/api/events/${event.id}`).set(bearer(ctx.user));

    expect(res.status).toBe(403);
  });
});
