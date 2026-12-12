/** Reads configuration from environment variables, failing fast on anything unsafe. */
export interface Config {
  port: number;
  databasePath: string;
  jwtSecret: string;
  jwtExpiresIn: string;
  corsOrigin: string;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const jwtSecret = env.JWT_SECRET;
  if (!jwtSecret || jwtSecret.length < 16) {
    throw new Error('JWT_SECRET must be set to at least 16 characters');
  }

  return {
    port: Number(env.PORT ?? 4000),
    databasePath: env.DATABASE_PATH ?? './data/app.db',
    jwtSecret,
    jwtExpiresIn: env.JWT_EXPIRES_IN ?? '1d',
    corsOrigin: env.CORS_ORIGIN ?? 'http://localhost:5173',
  };
}
