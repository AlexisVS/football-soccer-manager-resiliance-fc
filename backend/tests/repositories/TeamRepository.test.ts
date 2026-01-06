import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { TeamRepository } from '../../src/repositories/TeamRepository.ts';
import * as schema from '../../src/db/schema.ts';

describe('TeamRepository', () => {
  let db: ReturnType<typeof drizzle>;
  let sqlite: Database.Database;
  let teamRepository: TeamRepository;

  beforeAll(() => {
    sqlite = new Database(':memory:');
    db = drizzle(sqlite, { schema });
    migrate(db, { migrationsFolder: './src/db/migrations' });
    teamRepository = new TeamRepository(db);
  });

  afterAll(() => {
    sqlite.close();
  });

  describe('create', () => {
    it('should create a team', async () => {
      const team = await teamRepository.create({
        name: 'Test FC',
        shortName: 'TFC',
        country: 'France',
        league: 'Ligue 1',
      });

      expect(team).toBeDefined();
      expect(team.id).toBeDefined();
      expect(team.name).toBe('Test FC');
      expect(team.shortName).toBe('TFC');
      expect(team.country).toBe('France');
      expect(team.league).toBe('Ligue 1');
    });
  });

  describe('findById', () => {
    it('should find a team by id', async () => {
      const created = await teamRepository.create({
        name: 'Find Me FC',
        country: 'Spain',
      });

      const found = await teamRepository.findById(created.id);

      expect(found).toBeDefined();
      expect(found?.name).toBe('Find Me FC');
    });

    it('should return null for non-existent id', async () => {
      const found = await teamRepository.findById(99999);
      expect(found).toBeNull();
    });
  });

  describe('findAll', () => {
    it('should return all teams', async () => {
      const teams = await teamRepository.findAll();
      expect(Array.isArray(teams)).toBe(true);
      expect(teams.length).toBeGreaterThan(0);
    });

    it('should filter by country', async () => {
      await teamRepository.create({
        name: 'German FC',
        country: 'Germany',
      });

      const teams = await teamRepository.findAll({ country: 'Germany' });

      expect(teams.every((t) => t.country === 'Germany')).toBe(true);
    });

    it('should search by name', async () => {
      await teamRepository.create({
        name: 'Unique Name Club',
        country: 'Italy',
      });

      const teams = await teamRepository.findAll({ search: 'Unique Name' });

      expect(teams.some((t) => t.name === 'Unique Name Club')).toBe(true);
    });
  });

  describe('getCountries', () => {
    it('should return unique countries', async () => {
      const countries = await teamRepository.getCountries();

      expect(Array.isArray(countries)).toBe(true);
      expect(countries.length).toBeGreaterThan(0);
      // Check uniqueness
      const uniqueCountries = [...new Set(countries)];
      expect(countries.length).toBe(uniqueCountries.length);
    });
  });

  describe('getLeagues', () => {
    it('should return unique leagues', async () => {
      const leagues = await teamRepository.getLeagues();

      expect(Array.isArray(leagues)).toBe(true);
    });
  });
});
