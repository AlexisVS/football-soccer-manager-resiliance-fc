import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema.js';

const DATABASE_PATH = process.env['DATABASE_PATH'] ?? './data/resiliance-fc.db';

let sqlite: Database.Database | null = null;

export function getDatabase() {
  if (!sqlite) {
    sqlite = new Database(DATABASE_PATH);
    sqlite.pragma('journal_mode = WAL');
    sqlite.pragma('foreign_keys = ON');
  }
  return drizzle(sqlite, { schema });
}

export function closeDatabase() {
  if (sqlite) {
    sqlite.close();
    sqlite = null;
  }
}

export type DatabaseConnection = ReturnType<typeof getDatabase>;

export { schema };
