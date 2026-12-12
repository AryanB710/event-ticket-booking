import type { Express } from 'express';
import request from 'supertest';
import type { Db } from '../../src/db/database';

let counter = 0;

/** Registers a fresh regular user and returns their bearer token. */
export async function userToken(app: Express, name = 'Test User'): Promise<string> {
  counter += 1;
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name, email: `user${counter}@example.com`, password: 'password-123' });
  return res.body.token;
}

/** Creates an admin. Admins can't self-register, so the role is promoted in the database. */
export async function adminToken(app: Express, db: Db): Promise<string> {
  counter += 1;
  const email = `admin${counter}@example.com`;
  await request(app)
    .post('/api/auth/register')
    .send({ name: 'Admin', email, password: 'password-123' });
  db.prepare("UPDATE users SET role = 'admin' WHERE email = ?").run(email);
  const res = await request(app).post('/api/auth/login').send({ email, password: 'password-123' });
  return res.body.token;
}

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });
