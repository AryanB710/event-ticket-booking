import { createApp } from './app';
import { loadConfig } from './config';
import { openDatabase } from './db/database';
import { systemClock } from './shared/clock';

process.loadEnvFile?.('.env');

const config = loadConfig();
const db = openDatabase(config.databasePath);
const app = createApp({
  db,
  clock: systemClock,
  auth: { jwtSecret: config.jwtSecret, jwtExpiresIn: config.jwtExpiresIn },
  corsOrigin: config.corsOrigin,
});

app.listen(config.port, () => {
  console.log(`API listening on http://localhost:${config.port}`);
});
