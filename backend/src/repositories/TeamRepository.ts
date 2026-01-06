import { and, eq, like, sql } from 'drizzle-orm';
import type {
  CreateTeamInput,
  Team,
  TeamFilters,
  UpdateTeamInput,
} from '@resiliance-fc/shared';
import type { DatabaseConnection } from '../db/index.js';
import { teams } from '../db/schema.js';
import type { ITeamRepository } from './interfaces/ITeamRepository.js';

export class TeamRepository implements ITeamRepository {
  constructor(private readonly db: DatabaseConnection) {}

  async findAll(filters?: TeamFilters): Promise<Team[]> {
    const conditions = [];

    if (filters?.country) {
      conditions.push(eq(teams.country, filters.country));
    }

    if (filters?.league) {
      conditions.push(eq(teams.league, filters.league));
    }

    if (filters?.search) {
      conditions.push(like(teams.name, `%${filters.search}%`));
    }

    const rows =
      conditions.length > 0
        ? await this.db.select().from(teams).where(and(...conditions))
        : await this.db.select().from(teams);

    return rows.map(this.mapRowToTeam);
  }

  async findById(id: number): Promise<Team | null> {
    const rows = await this.db.select().from(teams).where(eq(teams.id, id));
    const row = rows[0];
    return row ? this.mapRowToTeam(row) : null;
  }

  async findByApiId(apiId: string, apiSource: string): Promise<Team | null> {
    const rows = await this.db
      .select()
      .from(teams)
      .where(and(eq(teams.apiId, apiId), eq(teams.apiSource, apiSource)));
    const row = rows[0];
    return row ? this.mapRowToTeam(row) : null;
  }

  async create(data: CreateTeamInput): Promise<Team> {
    const [row] = await this.db
      .insert(teams)
      .values({
        name: data.name,
        shortName: data.shortName ?? null,
        country: data.country ?? null,
        league: data.league ?? null,
        logoUrl: data.logoUrl ?? null,
        logoLocalPath: data.logoLocalPath ?? null,
        apiId: data.apiId ?? null,
        apiSource: data.apiSource ?? null,
      })
      .returning();

    if (!row) {
      throw new Error('Failed to create team');
    }

    return this.mapRowToTeam(row);
  }

  async createMany(data: CreateTeamInput[]): Promise<Team[]> {
    if (data.length === 0) {
      return [];
    }

    const rows = await this.db
      .insert(teams)
      .values(
        data.map((d) => ({
          name: d.name,
          shortName: d.shortName ?? null,
          country: d.country ?? null,
          league: d.league ?? null,
          logoUrl: d.logoUrl ?? null,
          logoLocalPath: d.logoLocalPath ?? null,
          apiId: d.apiId ?? null,
          apiSource: d.apiSource ?? null,
        })),
      )
      .returning();

    return rows.map(this.mapRowToTeam);
  }

  async update(id: number, data: UpdateTeamInput): Promise<Team | null> {
    const updateData: Partial<typeof teams.$inferInsert> = {
      updatedAt: new Date().toISOString(),
    };

    if (data.name !== undefined) {updateData.name = data.name;}
    if (data.shortName !== undefined) {updateData.shortName = data.shortName;}
    if (data.country !== undefined) {updateData.country = data.country;}
    if (data.league !== undefined) {updateData.league = data.league;}
    if (data.logoUrl !== undefined) {updateData.logoUrl = data.logoUrl;}
    if (data.logoLocalPath !== undefined)
      {updateData.logoLocalPath = data.logoLocalPath;}

    const rows = await this.db
      .update(teams)
      .set(updateData)
      .where(eq(teams.id, id))
      .returning();

    const row = rows[0];
    return row ? this.mapRowToTeam(row) : null;
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.db.delete(teams).where(eq(teams.id, id));
    return result.changes > 0;
  }

  async count(filters?: TeamFilters): Promise<number> {
    const conditions = [];

    if (filters?.country) {
      conditions.push(eq(teams.country, filters.country));
    }

    if (filters?.league) {
      conditions.push(eq(teams.league, filters.league));
    }

    if (filters?.search) {
      conditions.push(like(teams.name, `%${filters.search}%`));
    }

    const query =
      conditions.length > 0
        ? this.db
            .select({ count: sql<number>`count(*)` })
            .from(teams)
            .where(and(...conditions))
        : this.db.select({ count: sql<number>`count(*)` }).from(teams);

    const [result] = await query;
    return result?.count ?? 0;
  }

  async getCountries(): Promise<string[]> {
    const rows = await this.db
      .selectDistinct({ country: teams.country })
      .from(teams)
      .where(sql`${teams.country} IS NOT NULL`);

    return rows
      .map((r) => r.country)
      .filter((c): c is string => c !== null)
      .sort();
  }

  async getLeagues(): Promise<string[]> {
    const rows = await this.db
      .selectDistinct({ league: teams.league })
      .from(teams)
      .where(sql`${teams.league} IS NOT NULL`);

    return rows
      .map((r) => r.league)
      .filter((l): l is string => l !== null)
      .sort();
  }

  private mapRowToTeam(row: typeof teams.$inferSelect): Team {
    return {
      id: row.id,
      name: row.name,
      shortName: row.shortName,
      country: row.country,
      league: row.league,
      logoUrl: row.logoUrl,
      logoLocalPath: row.logoLocalPath,
      apiId: row.apiId,
      apiSource: row.apiSource,
      createdAt: new Date(row.createdAt),
      updatedAt: new Date(row.updatedAt),
    };
  }
}
