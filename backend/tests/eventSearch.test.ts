import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { adminToken, bearer, userToken } from './helpers/auth';
import { createEvent } from './helpers/events';
import { buildTestApp } from './helpers/testApp';

let app: ReturnType<typeof buildTestApp>['app'];
let clock: ReturnType<typeof buildTestApp>['clock'];
let user: string;

beforeEach(async () => {
  const built = buildTestApp();
  ({ app, clock } = built);
  const admin = await adminToken(app, built.db);
  user = await userToken(app);

  await createEvent(app, admin, {
    code: 'COLDPLAY',
    name: 'Coldplay: Music of the Spheres',
    venue: 'DY Patil Stadium, Mumbai',
    category: 'concert',
    startsAt: '2027-01-25T13:30:00Z',
    ticketPrice: 4500,
  });
  await createEvent(app, admin, {
    code: 'REACTCONF',
    name: 'React India Conference',
    venue: 'Goa Marriott',
    category: 'conference',
    startsAt: '2027-02-10T04:30:00Z',
    ticketPrice: 2999,
  });
  await createEvent(app, admin, {
    code: 'IPL-FINAL',
    name: 'IPL Final',
    venue: 'Narendra Modi Stadium, Ahmedabad',
    category: 'sports',
    startsAt: '2027-05-30T14:00:00Z',
    ticketPrice: 1200,
  });
  await createEvent(app, admin, {
    code: 'HAMLET',
    name: 'Hamlet',
    venue: 'Prithvi Theatre, Mumbai',
    category: 'theatre',
    startsAt: '2027-01-16T13:00:00Z',
    ticketPrice: 600,
  });
});

const search = (query: Record<string, string | number>) =>
  request(app).get('/api/events/search').query(query).set(bearer(user));

const codes = (res: request.Response) => res.body.events.map((e: { code: string }) => e.code);

describe('GET /api/events/search', () => {
  it('returns all upcoming events when no filters are given', async () => {
    const res = await search({});

    expect(res.status).toBe(200);
    expect(codes(res)).toEqual(['HAMLET', 'COLDPLAY', 'REACTCONF', 'IPL-FINAL']);
  });

  it('matches part of the name, ignoring case', async () => {
    expect(codes(await search({ name: 'coldPLAY' }))).toEqual(['COLDPLAY']);
  });

  it('matches part of the venue', async () => {
    expect(codes(await search({ venue: 'mumbai' }))).toEqual(['HAMLET', 'COLDPLAY']);
  });

  it('filters by category', async () => {
    expect(codes(await search({ category: 'sports' }))).toEqual(['IPL-FINAL']);
  });

  it('filters by a date range (inclusive)', async () => {
    const res = await search({ from: '2027-01-25T00:00:00Z', to: '2027-02-10T04:30:00Z' });
    expect(codes(res)).toEqual(['COLDPLAY', 'REACTCONF']);
  });

  it('treats a plain date as a whole UTC day', async () => {
    expect(codes(await search({ from: '2027-02-10', to: '2027-02-10' }))).toEqual(['REACTCONF']);
  });

  it('filters by a price range (inclusive)', async () => {
    expect(codes(await search({ minPrice: 1200, maxPrice: 2999 }))).toEqual([
      'REACTCONF',
      'IPL-FINAL',
    ]);
  });

  it('combines filters', async () => {
    expect(codes(await search({ venue: 'mumbai', maxPrice: 1000 }))).toEqual(['HAMLET']);
  });

  it('never returns events that have already started', async () => {
    clock.set(new Date('2027-01-20T00:00:00Z'));
    expect(codes(await search({ venue: 'mumbai' }))).toEqual(['COLDPLAY']);
  });

  it.each([
    ['from after to', { from: '2027-03-01', to: '2027-02-01' }],
    ['minPrice above maxPrice', { minPrice: 500, maxPrice: 100 }],
    ['an unknown category', { category: 'circus' }],
    ['a non-numeric price', { minPrice: 'cheap' }],
    ['an invalid date', { from: 'tomorrow' }],
  ])('rejects %s', async (_label, query) => {
    const res = await search(query);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('requires authentication', async () => {
    const res = await request(app).get('/api/events/search');
    expect(res.status).toBe(401);
  });
});
