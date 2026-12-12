import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import { AuthService } from './auth/authService';
import { authRoutes } from './auth/authRoutes';
import { TokenService } from './auth/tokenService';
import { BookingRepository } from './bookings/bookingRepository';
import { bookingRoutes } from './bookings/bookingRoutes';
import { BookingService } from './bookings/bookingService';
import { writeTransaction, type Db } from './db/database';
import { requireAuth } from './middleware/auth';
import { EventRepository } from './events/eventRepository';
import { eventRoutes } from './events/eventRoutes';
import { EventService } from './events/eventService';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import type { Clock } from './shared/clock';
import { UserRepository } from './users/userRepository';

export interface AuthConfig {
  jwtSecret: string;
  jwtExpiresIn: string;
  /** bcrypt cost factor; lowered in tests to keep them fast. */
  passwordHashRounds?: number;
}

export interface AppDependencies {
  db: Db;
  clock: Clock;
  auth: AuthConfig;
  corsOrigin?: string;
}

export function createApp(deps: AppDependencies): Express {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: deps.corsOrigin ?? '*' }));
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  const tokens = new TokenService(deps.auth.jwtSecret, deps.auth.jwtExpiresIn);
  const authenticate = requireAuth(tokens);
  const users = new UserRepository(deps.db);
  const authService = new AuthService(
    users,
    tokens,
    deps.clock,
    deps.auth.passwordHashRounds ?? 10,
  );

  const eventRepository = new EventRepository(deps.db);
  const eventService = new EventService(eventRepository, deps.clock);
  const bookingService = new BookingService(
    new BookingRepository(deps.db),
    eventRepository,
    deps.clock,
    writeTransaction(deps.db),
  );

  app.use('/api/auth', authRoutes(authService, authenticate));
  app.use('/api', bookingRoutes(bookingService, authenticate));
  app.use('/api/events', eventRoutes(eventService, authenticate));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
