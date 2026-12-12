import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import type { Db } from './db/database';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import type { Clock } from './shared/clock';

export interface AuthConfig {
  jwtSecret: string;
  jwtExpiresIn: string;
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

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
