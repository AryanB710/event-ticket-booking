/**
 * Creates an admin account (from ADMIN_EMAIL / ADMIN_PASSWORD) and a few sample
 * events, so the app has something to show on first run. Safe to run repeatedly.
 */
import bcrypt from 'bcryptjs';
import fs from 'node:fs';
import { openDatabase } from '../src/db/database';
import type { EventCategory } from '../src/events/event';
import { EventRepository } from '../src/events/eventRepository';
import { UserRepository } from '../src/users/userRepository';

if (fs.existsSync('.env')) process.loadEnvFile('.env');

const adminEmail = (process.env.ADMIN_EMAIL ?? 'admin@example.com').toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD;
if (!adminPassword || adminPassword.length < 8) {
  throw new Error('Set ADMIN_PASSWORD (at least 8 characters) before seeding');
}

const db = openDatabase(process.env.DATABASE_PATH ?? './data/app.db');
const users = new UserRepository(db);
const events = new EventRepository(db);
const now = new Date();

if (!users.findByEmail(adminEmail)) {
  users.create({
    name: 'Admin',
    email: adminEmail,
    passwordHash: bcrypt.hashSync(adminPassword, 10),
    role: 'admin',
    createdAt: now,
  });
  console.log(`Created admin ${adminEmail}`);
}

const daysFromNow = (days: number, hourUtc: number) => {
  const date = new Date(now);
  date.setUTCDate(date.getUTCDate() + days);
  date.setUTCHours(hourUtc, 0, 0, 0);
  return date;
};

const samples: Array<{
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  description: string;
  startsAt: Date;
  ticketPrice: number;
  seats: number;
}> = [
  {
    code: 'INDIE-NIGHTS',
    name: 'Indie Nights: Live in the Park',
    venue: 'Jawaharlal Nehru Stadium, Delhi',
    category: 'concert',
    description: 'An evening of independent artists under the open sky.',
    startsAt: daysFromNow(6, 13),
    ticketPrice: 1499,
    seats: 250,
  },
  {
    code: 'JSCONF-27',
    name: 'JavaScript Conference India',
    venue: 'Bangalore International Exhibition Centre',
    category: 'conference',
    description: 'Two tracks of talks on modern web development, testing and tooling.',
    startsAt: daysFromNow(14, 3),
    ticketPrice: 3999,
    seats: 400,
  },
  {
    code: 'DERBY-27',
    name: 'City Football Derby',
    venue: 'Salt Lake Stadium, Kolkata',
    category: 'sports',
    description: 'The season decider between two city rivals.',
    startsAt: daysFromNow(9, 12),
    ticketPrice: 799,
    seats: 1200,
  },
  {
    code: 'MIDSUMMER',
    name: "A Midsummer Night's Dream",
    venue: 'Prithvi Theatre, Mumbai',
    category: 'theatre',
    description: 'A fresh staging of the Shakespeare comedy.',
    startsAt: daysFromNow(3, 14),
    ticketPrice: 650,
    seats: 4,
  },
  {
    code: 'STANDUP-FRI',
    name: 'Friday Stand-up Showcase',
    venue: 'The Habitat, Mumbai',
    category: 'comedy',
    description: 'Five comics, one mic, no filter.',
    startsAt: daysFromNow(2, 15),
    ticketPrice: 499,
    seats: 0,
  },
];

for (const { seats, ...fields } of samples) {
  if (!events.findByCode(fields.code)) {
    events.create(fields, seats, now);
    console.log(`Created event ${fields.code}`);
  }
}

db.close();
