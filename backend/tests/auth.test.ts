import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { buildTestApp } from './helpers/testApp';

const validUser = { name: 'Asha Verma', email: 'asha@example.com', password: 'secret-pass-1' };

describe('POST /api/auth/register', () => {
  it('creates a user and returns a token without exposing the password', async () => {
    const { app } = buildTestApp();

    const res = await request(app).post('/api/auth/register').send(validUser);

    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toEqual({
      id: expect.any(Number),
      name: 'Asha Verma',
      email: 'asha@example.com',
      role: 'user',
    });
    expect(JSON.stringify(res.body)).not.toContain('secret-pass-1');
  });

  it('normalises the email so the same address cannot register twice', async () => {
    const { app } = buildTestApp();
    await request(app).post('/api/auth/register').send(validUser);

    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, email: '  ASHA@Example.com ' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EMAIL_TAKEN');
  });

  it('never lets a user register themselves as an admin', async () => {
    const { app } = buildTestApp();

    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, role: 'admin' });

    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('user');
  });

  it.each([
    ['missing name', { ...validUser, name: '' }],
    ['invalid email', { ...validUser, email: 'not-an-email' }],
    ['short password', { ...validUser, password: 'short' }],
    ['missing body', {}],
  ])('rejects %s with a validation error', async (_label, body) => {
    const { app } = buildTestApp();

    const res = await request(app).post('/api/auth/register').send(body);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details).toBeDefined();
  });
});

describe('POST /api/auth/login', () => {
  it('returns a token for valid credentials', async () => {
    const { app } = buildTestApp();
    await request(app).post('/api/auth/register').send(validUser);

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'Asha@example.com', password: validUser.password });

    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user.email).toBe('asha@example.com');
  });

  it.each([
    ['wrong password', { email: validUser.email, password: 'wrong-password' }],
    ['unknown email', { email: 'nobody@example.com', password: validUser.password }],
  ])('rejects a %s with the same generic error', async (_label, body) => {
    const { app } = buildTestApp();
    await request(app).post('/api/auth/register').send(validUser);

    const res = await request(app).post('/api/auth/login').send(body);

    expect(res.status).toBe(401);
    expect(res.body.error).toEqual({
      code: 'INVALID_CREDENTIALS',
      message: 'Email or password is incorrect',
    });
  });

  it('rejects a request without a password', async () => {
    const { app } = buildTestApp();

    const res = await request(app).post('/api/auth/login').send({ email: validUser.email });

    expect(res.status).toBe(400);
  });
});

describe('GET /api/auth/me', () => {
  it('returns the current user for a valid token', async () => {
    const { app } = buildTestApp();
    const { body } = await request(app).post('/api/auth/register').send(validUser);

    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${body.token}`);

    expect(res.status).toBe(200);
    expect(res.body.user).toEqual(body.user);
  });

  it.each([
    ['no header', undefined],
    ['a malformed header', 'Token abc'],
    ['an invalid token', 'Bearer not.a.jwt'],
  ])('returns 401 with %s', async (_label, header) => {
    const { app } = buildTestApp();
    const req = request(app).get('/api/auth/me');
    if (header) req.set('Authorization', header);

    const res = await req;

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });
});
