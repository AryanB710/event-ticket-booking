import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/config';

describe('loadConfig', () => {
  it('refuses to start without a strong JWT secret', () => {
    expect(() => loadConfig({})).toThrow('JWT_SECRET');
    expect(() => loadConfig({ JWT_SECRET: 'short' })).toThrow('JWT_SECRET');
  });

  it('uses sensible defaults', () => {
    expect(loadConfig({ JWT_SECRET: 'a-very-long-secret-value' })).toEqual({
      port: 4000,
      databasePath: './data/app.db',
      jwtSecret: 'a-very-long-secret-value',
      jwtExpiresIn: '1d',
      corsOrigin: 'http://localhost:5173',
    });
  });

  it('reads values from the environment', () => {
    const config = loadConfig({
      JWT_SECRET: 'a-very-long-secret-value',
      PORT: '8080',
      DATABASE_PATH: '/var/data/app.db',
      CORS_ORIGIN: 'https://ticketly.example.com',
    });
    expect(config).toMatchObject({
      port: 8080,
      databasePath: '/var/data/app.db',
      corsOrigin: 'https://ticketly.example.com',
    });
  });
});
