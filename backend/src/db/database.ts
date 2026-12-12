import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { SCHEMA } from './schema';

export type Db = Database.Database;

/** Opens (or creates) the SQLite database file and makes sure the schema exists. */
export function openDatabase(filename: string): Db {
  if (filename !== ':memory:') {
    fs.mkdirSync(path.dirname(filename), { recursive: true });
  }
  const db = new Database(filename);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.pragma('busy_timeout = 5000');
  db.exec(SCHEMA);
  return db;
}

/**
 * Runs work in a write transaction that takes the write lock up front
 * (BEGIN IMMEDIATE). A default (deferred) transaction starts as a reader and
 * upgrades on its first write; when another process has written in between,
 * SQLite can't upgrade it and fails at once with "database is locked" instead
 * of waiting. Taking the lock first means callers queue on busy_timeout.
 */
export function writeTransaction(db: Db) {
  return <T>(work: () => T): T => db.transaction(work).immediate();
}
