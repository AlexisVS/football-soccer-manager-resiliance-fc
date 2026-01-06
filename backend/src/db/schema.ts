import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const teams = sqliteTable('teams', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  shortName: text('short_name'),
  country: text('country'),
  league: text('league'),
  logoUrl: text('logo_url'),
  logoLocalPath: text('logo_local_path'),
  apiId: text('api_id'),
  apiSource: text('api_source'),
  createdAt: text('created_at')
    .notNull()
    .default(sql`(datetime('now'))`),
  updatedAt: text('updated_at')
    .notNull()
    .default(sql`(datetime('now'))`),
});

export const phrases = sqliteTable('phrases', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  teamId: integer('team_id')
    .notNull()
    .references(() => teams.id, { onDelete: 'cascade' }),
  content: text('content').notNull(),
  author: text('author'),
  isDrawn: integer('is_drawn', { mode: 'boolean' }).notNull().default(false),
  drawnAt: text('drawn_at'),
  createdAt: text('created_at')
    .notNull()
    .default(sql`(datetime('now'))`),
});

export const draws = sqliteTable('draws', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  phraseId: integer('phrase_id')
    .notNull()
    .references(() => phrases.id, { onDelete: 'cascade' }),
  drawnAt: text('drawn_at')
    .notNull()
    .default(sql`(datetime('now'))`),
  sessionName: text('session_name'),
});

export const seederHistory = sqliteTable('seeder_history', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  seederName: text('seeder_name').notNull(),
  apiSource: text('api_source').notNull(),
  teamsCount: integer('teams_count').notNull(),
  dataSnapshot: text('data_snapshot').notNull(),
  executedAt: text('executed_at')
    .notNull()
    .default(sql`(datetime('now'))`),
});

export type TeamRow = typeof teams.$inferSelect;
export type NewTeamRow = typeof teams.$inferInsert;

export type PhraseRow = typeof phrases.$inferSelect;
export type NewPhraseRow = typeof phrases.$inferInsert;

export type DrawRow = typeof draws.$inferSelect;
export type NewDrawRow = typeof draws.$inferInsert;

export type SeederHistoryRow = typeof seederHistory.$inferSelect;
export type NewSeederHistoryRow = typeof seederHistory.$inferInsert;
