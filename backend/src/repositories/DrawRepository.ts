import { desc, eq, sql } from 'drizzle-orm';
import type {
  CreateDrawInput,
  Draw,
  DrawWithPhrase,
} from '@resiliance-fc/shared';
import type { DatabaseConnection } from '../db/index.js';
import { draws, phrases, teams } from '../db/schema.js';
import type { IDrawRepository } from './interfaces/IDrawRepository.js';

export class DrawRepository implements IDrawRepository {
  constructor(private readonly db: DatabaseConnection) {}

  async findAll(sessionName?: string): Promise<DrawWithPhrase[]> {
    const query = this.db
      .select({
        draw: draws,
        phrase: phrases,
        team: teams,
      })
      .from(draws)
      .innerJoin(phrases, eq(draws.phraseId, phrases.id))
      .innerJoin(teams, eq(phrases.teamId, teams.id))
      .orderBy(desc(draws.drawnAt));

    const rows = sessionName
      ? await query.where(eq(draws.sessionName, sessionName))
      : await query;

    return rows.map((row) => this.mapRowToDrawWithPhrase(row));
  }

  async findById(id: number): Promise<DrawWithPhrase | null> {
    const rows = await this.db
      .select({
        draw: draws,
        phrase: phrases,
        team: teams,
      })
      .from(draws)
      .innerJoin(phrases, eq(draws.phraseId, phrases.id))
      .innerJoin(teams, eq(phrases.teamId, teams.id))
      .where(eq(draws.id, id));

    const row = rows[0];
    return row ? this.mapRowToDrawWithPhrase(row) : null;
  }

  async findLatest(limit: number = 10): Promise<DrawWithPhrase[]> {
    const rows = await this.db
      .select({
        draw: draws,
        phrase: phrases,
        team: teams,
      })
      .from(draws)
      .innerJoin(phrases, eq(draws.phraseId, phrases.id))
      .innerJoin(teams, eq(phrases.teamId, teams.id))
      .orderBy(desc(draws.drawnAt))
      .limit(limit);

    return rows.map((row) => this.mapRowToDrawWithPhrase(row));
  }

  async create(data: CreateDrawInput): Promise<Draw> {
    const [row] = await this.db
      .insert(draws)
      .values({
        phraseId: data.phraseId,
        sessionName: data.sessionName ?? null,
      })
      .returning();

    if (!row) {
      throw new Error('Failed to create draw');
    }

    return this.mapRowToDraw(row);
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.db.delete(draws).where(eq(draws.id, id));
    return result.changes > 0;
  }

  async deleteBySession(sessionName: string): Promise<number> {
    const result = await this.db
      .delete(draws)
      .where(eq(draws.sessionName, sessionName));
    return result.changes;
  }

  async count(sessionName?: string): Promise<number> {
    const query = sessionName
      ? this.db
          .select({ count: sql<number>`count(*)` })
          .from(draws)
          .where(eq(draws.sessionName, sessionName))
      : this.db.select({ count: sql<number>`count(*)` }).from(draws);

    const [result] = await query;
    return result?.count ?? 0;
  }

  async getSessions(): Promise<string[]> {
    const rows = await this.db
      .selectDistinct({ sessionName: draws.sessionName })
      .from(draws)
      .where(sql`${draws.sessionName} IS NOT NULL`);

    return rows
      .map((r) => r.sessionName)
      .filter((s): s is string => s !== null)
      .sort();
  }

  private mapRowToDraw(row: typeof draws.$inferSelect): Draw {
    return {
      id: row.id,
      phraseId: row.phraseId,
      drawnAt: new Date(row.drawnAt),
      sessionName: row.sessionName,
    };
  }

  private mapRowToDrawWithPhrase(row: {
    draw: typeof draws.$inferSelect;
    phrase: typeof phrases.$inferSelect;
    team: typeof teams.$inferSelect;
  }): DrawWithPhrase {
    return {
      ...this.mapRowToDraw(row.draw),
      phrase: {
        id: row.phrase.id,
        teamId: row.phrase.teamId,
        content: row.phrase.content,
        author: row.phrase.author,
        isDrawn: row.phrase.isDrawn,
        drawnAt: row.phrase.drawnAt ? new Date(row.phrase.drawnAt) : null,
        createdAt: new Date(row.phrase.createdAt),
        team: {
          id: row.team.id,
          name: row.team.name,
          shortName: row.team.shortName,
          country: row.team.country,
          league: row.team.league,
          logoUrl: row.team.logoUrl,
          logoLocalPath: row.team.logoLocalPath,
          apiId: row.team.apiId,
          apiSource: row.team.apiSource,
          createdAt: new Date(row.team.createdAt),
          updatedAt: new Date(row.team.updatedAt),
        },
      },
    };
  }
}
