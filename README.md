# Ticketly: Event Ticket Booking System

[![CI](https://github.com/AryanB710/event-ticket-booking/actions/workflows/ci.yml/badge.svg)](https://github.com/AryanB710/event-ticket-booking/actions/workflows/ci.yml)

A full-stack app for browsing and booking event tickets, built as a TDD kata.
Users register, search upcoming events, book tickets and cancel bookings. Admins
create, edit and delete events and add seats.

![Events dashboard](docs/screenshots/events.jpg)

## Where to look first

The CRUD is the easy part of this kata. The hard question is whether the
seat count stays right when real users click, retry and race each other.
Most of the effort went there:

| What | Why it matters | Where |
| ---- | -------------- | ----- |
| **Property-based model test** | Thousands of random book, cancel, add-seats and clock-move sequences are checked against a small model of the rules. After every step, seats left + tickets sold must equal total capacity. When it fails, it shrinks to the shortest sequence that reproduces the bug. | [`bookingInvariants.test.ts`](backend/tests/bookingInvariants.test.ts) |
| **Multi-process race test, and the bug it found** | Six OS processes book the same event through one database file. It failed on the first run: about 80% of bookings returned HTTP 500 `database is locked` while seats were left. The fix is one line, explained in [ADR 2](docs/decisions/0002-immediate-write-transactions.md). | [`multiProcessBooking.test.ts`](backend/tests/multiProcessBooking.test.ts) |
| **Safe retries (`Idempotency-Key`)** | A double-click or a dropped response must not book twice. Retrying with the same key returns the original booking. The UI sends one key per intended booking. | [ADR 4](docs/decisions/0004-idempotent-bookings.md) |
| **Decision records** | Each design choice, the alternatives and the trade-offs, in a page each. | [`docs/decisions/`](docs/decisions/) |
| **Commit history** | Red, green and refactor commits, including the failing race test committed before its fix. | `git log --oneline` |

## Contents

- [Where to look first](#where-to-look-first)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Running it locally](#running-it-locally)
- [Running the tests](#running-the-tests)
- [API](#api)
- [Business rules and design decisions](#business-rules-and-design-decisions)
- [Project structure](#project-structure)
- [Screenshots](#screenshots)
- [Known limitations](#known-limitations)
- [My AI Usage](#my-ai-usage)

## Features

**Users**
- Register and log in (JWT, passwords hashed with bcrypt)
- Browse upcoming events, soonest first
- Search by name, venue, category, date range and price range
- Book 1–10 tickets at a time. The Book button is disabled for sold-out or started events. Retries never book twice.
- My Bookings: see confirmed and cancelled bookings, and cancel before the event starts

**Admins**
- Create, edit and delete events
- Add seats to an event (including sold-out ones)

**Quality**
- 107 backend tests (98% line coverage), including a property-based test and a multi-process race test, and 31 frontend tests
- GitHub Actions runs lint, typecheck, tests with coverage and the frontend build on every push
- Responsive layout, loading/empty/error states, confirmation before destructive actions

## Tech stack

| Layer    | Choice | Why |
| -------- | ------ | --- |
| Backend  | Node.js 24, TypeScript, Express 5 | Same language across the stack; Express 5 forwards async errors to the error handler |
| Database | SQLite via `better-sqlite3` | A real file database with transactions, no server to install. The SQL is plain and portable to PostgreSQL. |
| Validation | zod | One schema gives parsing, types and readable field errors |
| Auth     | JWT (`jsonwebtoken`), `bcryptjs` | Stateless token auth as the kata asks |
| Frontend | React 19, React Router 7, Tailwind CSS 4, Vite | As required by the kata |
| Tests    | Vitest, Supertest, React Testing Library, fast-check | One runner for both packages; fast-check for property-based tests |

## Running it locally

Requires Node.js 22.12 or newer.

### 1. Backend (http://localhost:4000)

```bash
cd backend
npm install
cp .env.example .env    # then set JWT_SECRET and ADMIN_PASSWORD
npm run seed            # creates the admin account and sample events
npm run dev
```

Check it's up: `curl http://localhost:4000/api/health`.

| Variable | Purpose | Default |
| -------- | ------- | ------- |
| `PORT` | API port | `4000` |
| `DATABASE_PATH` | SQLite file | `./data/app.db` |
| `JWT_SECRET` | Token signing secret, at least 16 characters (required) | none |
| `JWT_EXPIRES_IN` | Token lifetime | `1d` |
| `CORS_ORIGIN` | Allowed frontend origin | `http://localhost:5173` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Admin account created by `npm run seed` | `admin@example.com` / none |

Admins can't sign up through the API. The seed script is the only way to create one.

### 2. Frontend (http://localhost:5173)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 and log in as the seeded admin (`ADMIN_EMAIL` /
`ADMIN_PASSWORD` from your `.env`), or register a normal user.

In development, Vite proxies `/api` to the backend. For a deployed build, set
`VITE_API_URL` to the API's URL (see `frontend/.env.example`).

## Running the tests

```bash
cd backend && npm test             # or npm run test:coverage
cd frontend && npm test
```

Both packages also have `npm run lint` and `npm run typecheck`.

The full output, with coverage tables, is in [docs/test-report.md](docs/test-report.md).
Summary:

| Package  | Tests | Line coverage |
| -------- | ----- | ------------- |
| Backend  | 107 passed | 98% |
| Frontend | 31 passed | 33% (helpers, components and API client are tested; pages are not yet) |

Backend tests go through the HTTP API with Supertest against a fresh SQLite
database for each test. A `FixedClock` is injected so rules like "can't book an
event that has started" are tested at exact times. The property-based and
multi-process tests are described in [ADR 5](docs/decisions/0005-testing-strategy.md).

## API

All endpoints except health, register and login need `Authorization: Bearer <token>`.
Errors always have the shape `{ "error": { "code", "message", "details?" } }`.

| Method | Path | Who | Notes |
| ------ | ---- | --- | ----- |
| POST | `/api/auth/register` | anyone | `{ name, email, password }` → `{ token, user }` |
| POST | `/api/auth/login` | anyone | `{ email, password }` → `{ token, user }` |
| GET | `/api/health` | anyone | `{ status: "ok" }` |
| GET | `/api/auth/me` | user | current user |
| GET | `/api/events` | user | upcoming events, soonest first |
| GET | `/api/events/search` | user | query: `name`, `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice` |
| GET | `/api/events/:id` | user | one event |
| POST | `/api/events` | admin | create |
| PUT | `/api/events/:id` | admin | partial update (not seats) |
| DELETE | `/api/events/:id` | admin | blocked while confirmed bookings exist |
| POST | `/api/events/:id/add-seats` | admin | `{ seats }` |
| POST | `/api/events/:id/book` | user | `{ tickets }`, optional `Idempotency-Key` header |
| GET | `/api/bookings/me` | user | caller's bookings, newest first |
| POST | `/api/bookings/:id/cancel` | owner | cancel before the event starts |

| Status | Meaning |
| ------ | ------- |
| `400` | Invalid input (field errors in `details`) |
| `401` | Not logged in, or the token is invalid |
| `403` | Logged in but not allowed |
| `404` | Not found |
| `409` | Conflicts with the current state: `EVENT_CODE_TAKEN`, `NOT_ENOUGH_SEATS`, `SOLD_OUT`, `EVENT_STARTED`, `ALREADY_CANCELLED`, `EVENT_HAS_BOOKINGS`, `EMAIL_TAKEN` |
| `422` | `IDEMPOTENCY_KEY_REUSED`: the same key was sent with a different request |

A replayed booking returns `200` with the header `Idempotent-Replayed: true`
instead of `201`.

## Business rules and design decisions

**Rules from the kata, and how they are enforced**

- **Unique event code.** Codes are trimmed and upper-cased, so `coldplay-1` and `COLDPLAY-1` are the same code. The service checks first, and a `UNIQUE` constraint in the database backs it up. Keeping its own code on update is allowed.
- **Ticket count.** Must be a whole number from 1 to 100 (the UI allows up to 10). `"2"` as a string is rejected because input isn't coerced. Invalid requests never touch the seat count.
- **No overselling.** Seats are taken with one conditional statement: `UPDATE events SET seats_available = seats_available - ? WHERE id = ? AND seats_available >= ?`. If no row changes, the booking fails. Because the check and the decrement are one atomic statement, two simultaneous requests can't both get the last seats. Booking transactions also take SQLite's write lock up front, so concurrent bookings from several processes wait their turn instead of failing ([ADR 2](docs/decisions/0002-immediate-write-transactions.md)).
- **Price snapshot.** Each booking stores the unit price and total at booking time. Changing the event's price later doesn't change existing bookings.
- **Money as integers.** Prices are stored as paise (`INTEGER`) to avoid floating-point errors. The API uses rupees with at most 2 decimals.
- **Cancellation.** Only the owner can cancel, only before the start time, and only once. `UPDATE … WHERE status = 'confirmed'` makes a double cancel fail even under concurrency. Cancelling returns the seats in the same transaction.

**Gaps in the spec, and what I decided**

| Question | Decision |
| -------- | -------- |
| Does browsing events need login? | Yes. The kata lists the event endpoints under "Protected". |
| Can an admin create an event in the past? | No, the start time must be in the future. |
| Can PUT change the seat count? | No. Seats only change through bookings, cancellations and add-seats, so an edit can't overwrite tickets already sold. |
| What happens to bookings when an event is deleted? | Deletion is blocked while confirmed bookings exist (`409 EVENT_HAS_BOOKINGS`). Cancelled bookings are removed with the event. |
| Can seats be added to an event that has started? | No (`409 EVENT_STARTED`). |
| Is "started" inclusive? | Yes. At exactly the start time the event counts as started. |
| How do date filters work? | Full ISO date-times are used as given. A plain `YYYY-MM-DD` covers that whole UTC day. The frontend sends the user's local day as a date-time range, so an Indian user's "20 Feb" means 20 Feb in IST. |
| How are categories defined? | A fixed list: concert, conference, sports, theatre, comedy, other. |
| Can someone register as admin? | No. `role` in the register body is ignored. Admins come from the seed script. |
| Should login say whether the email exists? | No. Unknown email and wrong password return the same message. |

**Architecture.** Each feature (`auth`, `events`, `bookings`) has the same layers:
routes (HTTP and input parsing) → service (business rules) → repository (SQL).
Services throw domain errors (`ConflictError('SOLD_OUT', …)`), and one error
middleware turns them into responses. Dependencies such as the database, the
clock and the token settings are passed into `createApp`, which is how tests get
an isolated database and a controllable clock.

## Project structure

```
backend/
  src/
    app.ts                 wires repositories, services and routes
    server.ts              entry point
    auth/ users/ events/ bookings/   one folder per feature: routes, service, repository, schemas
    middleware/            auth guards, error handler
    shared/                errors, clock, money, validation helper
    db/                    schema, connection, migration, write transactions
  tests/                   API tests per feature + helpers
  scripts/seed.ts
frontend/
  src/
    api/                   fetch client, endpoints, types
    auth/                  auth context, route guard
    components/            EventCard, BookingDialog, EventForm, Modal, …
    pages/                 Events, My Bookings, Admin, Login/Register
    lib/                   formatting, useResource hook
docs/                      decision records, screenshots and test report
.github/workflows/ci.yml
```

## Screenshots

| | |
| --- | --- |
| ![Events](docs/screenshots/events.jpg) Events dashboard with search | ![Booking](docs/screenshots/booking-dialog.jpg) Choosing tickets |
| ![My bookings](docs/screenshots/my-bookings.jpg) My Bookings (cancelled booking) | ![Admin](docs/screenshots/admin.jpg) Admin event management |
| ![Validation](docs/screenshots/event-form-validation.jpg) Server validation errors on the event form | ![Mobile](docs/screenshots/mobile.jpg) Mobile layout |

## Known limitations

Things I'd do next, in rough order:

- **Frontend page tests and an end-to-end test.** Helpers and components are tested; the pages aren't. A Playwright run of register → book → cancel would cover the full flow.
- **Token storage.** The JWT lives in `localStorage`, which a script injected through XSS could read. An `httpOnly` cookie with CSRF protection is safer.
- **Role inside the token.** A demoted admin keeps admin access until the token expires. Short-lived tokens with refresh, or a role check against the database, would fix it.
- **Rate limiting** on login and booking.
- **Idempotency keys never expire.** They should be cleaned up after about a day.
- **Pagination** for event lists and My Bookings.
- **PostgreSQL for production.** SQLite allows one writer at a time and needs a persistent disk when hosted.

## My AI Usage

### Tools

- **Claude Code (Claude Opus 5.5)**, in the Claude desktop app.

### How I used it

I used Claude Code as a pair programmer for the whole project. The full, unedited
conversation is in [`prompts/`](prompts/). Every commit it helped with has a
`Co-Authored-By: Claude` trailer.

- **Understanding the task.** I asked it to summarise the assessment, point out
  the tricky parts (overselling, price snapshots, ticket validation, time zones,
  gaps in the spec) and suggest a plan.
- **Writing code test-first.** For each feature it wrote failing tests first,
  committed them (red), then wrote the code that passes them (green), then
  refactored. Writing the tests, the implementation and the refactors was AI
  work. I reviewed it as we went.
- **Going beyond the kata.** I asked how to make the submission stand out.
  It proposed the property-based test, the multi-process race test, idempotent
  bookings and the decision records, and wrote them test-first. The race test
  failed on its first run, which is how the locking bug in ADR 2 was found.
- **Checking in the browser.** It ran the app and clicked through the flows.
  That caught two bugs the unit tests missed: an empty price in the event form
  was sent as `0`, and the nav wrapped badly on phones. Both were fixed
  test-first.
- **Docs.** It drafted this README and generated the test report and screenshots.

### Reflection

I'll be honest about how this went. I instructed Claude Code to build the
project, and it wrote nearly all of the code, tests and documentation. My part
was setting the direction and making the calls: asking it to explain the
problem and its tricky parts, telling it to build the whole thing, pushing it to
go beyond the basic kata, and deciding when to publish. I ran and reviewed the
results, but I understood most of the backend only *after* it was built, when I
asked it to walk me through the project piece by piece. If I did this again,
I'd reverse that order.

The part that changed how I think was the concurrency bug. I would have tested
overselling by firing ten requests "in parallel" and checking the seat count.
That was exactly the test we had, and it passed. It took a test with six
separate processes to show that 80% of bookings were failing with "database is
locked". I learned that one Node process can't really test concurrency, and that
a passing test can still be proving nothing.

Early on I wanted the project to look like I wrote it alone. I was told the
assessment requires disclosing AI use, and I now think that's right. The commit
trailers and raw prompts make it clear what I did and didn't do, and the
interview is where I show what I understand.

What I'd push back on: it moved fast, and I rarely stopped to ask "why" until
the end. The frontend pages also have no tests.

Next time, I'll write each failing test myself and let AI write the code that
passes it, so the thinking about behaviour is mine.
