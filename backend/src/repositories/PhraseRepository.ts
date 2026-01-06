import { and, eq, ne, sql } from 'drizzle-orm';
import type {
  CreatePhraseInput,
  Phrase,
  PhraseFilters,
  PhraseWithTeam,
  UpdatePhraseInput,
} from '@resiliance-fc/shared';
import type { DatabaseConnection } from '../db/index.js';
import { phrases, teams } from '../db/schema.js';
import type { IPhraseRepository } from './interfaces/IPhraseRepository.js';

export class PhraseRepository implements IPhraseRepository {
  constructor(private readonly db: DatabaseConnection) {}

  async findAll(filters?: PhraseFilters): Promise<PhraseWithTeam[]> {
    const conditions = [];

    if (filters?.teamId !== undefined) {
      conditions.push(eq(phrases.teamId, filters.teamId));
    }

    if (filters?.isDrawn !== undefined) {
      conditions.push(eq(phrases.isDrawn, filters.isDrawn));
    }

    if (filters?.author) {
      conditions.push(eq(phrases.author, filters.author));
    }

    if (filters?.excludeAuthor) {
      conditions.push(ne(phrases.author, filters.excludeAuthor));
    }

    const query = this.db
      .select({
        phrase: phrases,
        team: teams,
      })
      .from(phrases)
      .innerJoin(teams, eq(phrases.teamId, teams.id));

    const rows =
      conditions.length > 0
        ? await query.where(and(...conditions))
        : await query;

    return rows.map((row) => this.mapRowToPhraseWithTeam(row));
  }

  async findById(id: number): Promise<PhraseWithTeam | null> {
    const rows = await this.db
      .select({
        phrase: phrases,
        team: teams,
      })
      .from(phrases)
      .innerJoin(teams, eq(phrases.teamId, teams.id))
      .where(eq(phrases.id, id));

    const row = rows[0];
    return row ? this.mapRowToPhraseWithTeam(row) : null;
  }

  async findRandom(filters?: PhraseFilters): Promise<PhraseWithTeam | null> {
    const conditions = [];

    if (filters?.teamId !== undefined) {
      conditions.push(eq(phrases.teamId, filters.teamId));
    }

    if (filters?.isDrawn !== undefined) {
      conditions.push(eq(phrases.isDrawn, filters.isDrawn));
    }

    if (filters?.author) {
      conditions.push(eq(phrases.author, filters.author));
    }

    if (filters?.excludeAuthor) {
      conditions.push(ne(phrases.author, filters.excludeAuthor));
    }

    const query = this.db
      .select({
        phrase: phrases,
        team: teams,
      })
      .from(phrases)
      .innerJoin(teams, eq(phrases.teamId, teams.id))
      .orderBy(sql`RANDOM()`)
      .limit(1);

    const rows =
      conditions.length > 0
        ? await query.where(and(...conditions))
        : await query;

    const row = rows[0];
    return row ? this.mapRowToPhraseWithTeam(row) : null;
  }

  async create(data: CreatePhraseInput): Promise<Phrase> {
    const [row] = await this.db
      .insert(phrases)
      .values({
        teamId: data.teamId,
        content: data.content,
        author: data.author ?? null,
      })
      .returning();

    if (!row) {
      throw new Error('Failed to create phrase');
    }

    return this.mapRowToPhrase(row);
  }

  async update(id: number, data: UpdatePhraseInput): Promise<Phrase | null> {
    const updateData: Partial<typeof phrases.$inferInsert> = {};

    if (data.content !== undefined) {updateData.content = data.content;}
    if (data.author !== undefined) {updateData.author = data.author;}
    if (data.isDrawn !== undefined) {updateData.isDrawn = data.isDrawn;}

    const rows = await this.db
      .update(phrases)
      .set(updateData)
      .where(eq(phrases.id, id))
      .returning();

    const row = rows[0];
    return row ? this.mapRowToPhrase(row) : null;
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.db.delete(phrases).where(eq(phrases.id, id));
    return result.changes > 0;
  }

  async count(filters?: PhraseFilters): Promise<number> {
    const conditions = [];

    if (filters?.teamId !== undefined) {
      conditions.push(eq(phrases.teamId, filters.teamId));
    }

    if (filters?.isDrawn !== undefined) {
      conditions.push(eq(phrases.isDrawn, filters.isDrawn));
    }

    if (filters?.author) {
      conditions.push(eq(phrases.author, filters.author));
    }

    if (filters?.excludeAuthor) {
      conditions.push(ne(phrases.author, filters.excludeAuthor));
    }

    const query =
      conditions.length > 0
        ? this.db
            .select({ count: sql<number>`count(*)` })
            .from(phrases)
            .where(and(...conditions))
        : this.db.select({ count: sql<number>`count(*)` }).from(phrases);

    const [result] = await query;
    return result?.count ?? 0;
  }

  async resetDrawnStatus(): Promise<number> {
    const result = await this.db
      .update(phrases)
      .set({ isDrawn: false, drawnAt: null });
    return result.changes;
  }

  async markAsDrawn(id: number): Promise<Phrase | null> {
    const rows = await this.db
      .update(phrases)
      .set({
        isDrawn: true,
        drawnAt: new Date().toISOString(),
      })
      .where(eq(phrases.id, id))
      .returning();

    const row = rows[0];
    return row ? this.mapRowToPhrase(row) : null;
  }

  private mapRowToPhrase(row: typeof phrases.$inferSelect): Phrase {
    return {
      id: row.id,
      teamId: row.teamId,
      content: row.content,
      author: row.author,
      isDrawn: row.isDrawn,
      drawnAt: row.drawnAt ? new Date(row.drawnAt) : null,
      createdAt: new Date(row.createdAt),
    };
  }

  private mapRowToPhraseWithTeam(row: {
    phrase: typeof phrases.$inferSelect;
    team: typeof teams.$inferSelect;
  }): PhraseWithTeam {
    return {
      ...this.mapRowToPhrase(row.phrase),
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
    };
  }
}
