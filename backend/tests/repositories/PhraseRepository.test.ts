import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { TeamRepository } from '../../src/repositories/TeamRepository.ts';
import { PhraseRepository } from '../../src/repositories/PhraseRepository.ts';
import * as schema from '../../src/db/schema.ts';

describe('PhraseRepository', () => {
  let db: ReturnType<typeof drizzle>;
  let sqlite: Database.Database;
  let teamRepository: TeamRepository;
  let phraseRepository: PhraseRepository;
  let testTeamId: number;

  beforeAll(async () => {
    sqlite = new Database(':memory:');
    db = drizzle(sqlite, { schema });
    migrate(db, { migrationsFolder: './src/db/migrations' });
    teamRepository = new TeamRepository(db);
    phraseRepository = new PhraseRepository(db);

    // Create a test team
    const team = await teamRepository.create({
      name: 'Phrase Test FC',
      country: 'Belgium',
    });
    testTeamId = team.id;
  });

  afterAll(() => {
    sqlite.close();
  });

  describe('create', () => {
    it('should create a phrase', async () => {
      const phrase = await phraseRepository.create({
        teamId: testTeamId,
        content: 'Test phrase content',
        author: 'Test Author',
      });

      expect(phrase).toBeDefined();
      expect(phrase.id).toBeDefined();
      expect(phrase.teamId).toBe(testTeamId);
      expect(phrase.content).toBe('Test phrase content');
      expect(phrase.author).toBe('Test Author');
      expect(phrase.isDrawn).toBe(false);
    });

    it('should create a phrase without author', async () => {
      const phrase = await phraseRepository.create({
        teamId: testTeamId,
        content: 'Anonymous phrase',
      });

      expect(phrase).toBeDefined();
      expect(phrase.author).toBeNull();
    });
  });

  describe('findById', () => {
    it('should find a phrase by id with team', async () => {
      const created = await phraseRepository.create({
        teamId: testTeamId,
        content: 'Find this phrase',
      });

      const found = await phraseRepository.findById(created.id);

      expect(found).toBeDefined();
      expect(found?.content).toBe('Find this phrase');
      expect(found?.team).toBeDefined();
      expect(found?.team.name).toBe('Phrase Test FC');
    });

    it('should return null for non-existent id', async () => {
      const found = await phraseRepository.findById(99999);
      expect(found).toBeNull();
    });
  });

  describe('findAll', () => {
    it('should return all phrases with teams', async () => {
      const phrases = await phraseRepository.findAll();

      expect(Array.isArray(phrases)).toBe(true);
      expect(phrases.length).toBeGreaterThan(0);
      expect(phrases[0].team).toBeDefined();
    });

    it('should filter by teamId', async () => {
      const phrases = await phraseRepository.findAll({ teamId: testTeamId });

      expect(phrases.every((p) => p.teamId === testTeamId)).toBe(true);
    });

    it('should filter by isDrawn', async () => {
      const phrases = await phraseRepository.findAll({ isDrawn: false });

      expect(phrases.every((p) => p.isDrawn === false)).toBe(true);
    });
  });

  describe('markAsDrawn', () => {
    it('should mark a phrase as drawn', async () => {
      const phrase = await phraseRepository.create({
        teamId: testTeamId,
        content: 'To be drawn',
      });

      expect(phrase.isDrawn).toBe(false);

      const updated = await phraseRepository.markAsDrawn(phrase.id);

      expect(updated).toBeDefined();
      expect(updated?.isDrawn).toBe(true);
      expect(updated?.drawnAt).toBeDefined();
    });
  });

  describe('count', () => {
    it('should return phrase count', async () => {
      const count = await phraseRepository.count();

      expect(typeof count).toBe('number');
      expect(count).toBeGreaterThan(0);
    });

    it('should filter count by teamId', async () => {
      const count = await phraseRepository.count({ teamId: testTeamId });

      expect(typeof count).toBe('number');
      expect(count).toBeGreaterThan(0);
    });
  });

  describe('resetDrawnStatus', () => {
    it('should reset all drawn phrases', async () => {
      // Mark some as drawn
      const phrase = await phraseRepository.create({
        teamId: testTeamId,
        content: 'Will be reset',
      });
      await phraseRepository.markAsDrawn(phrase.id);

      // Reset
      const resetCount = await phraseRepository.resetDrawnStatus();
      expect(typeof resetCount).toBe('number');

      // Check
      const found = await phraseRepository.findById(phrase.id);
      expect(found?.isDrawn).toBe(false);
      expect(found?.drawnAt).toBeNull();
    });
  });

  describe('findRandom', () => {
    it('should return a random phrase', async () => {
      const phrase = await phraseRepository.findRandom();

      expect(phrase).toBeDefined();
      expect(phrase?.team).toBeDefined();
    });

    it('should filter by isDrawn', async () => {
      await phraseRepository.resetDrawnStatus();

      const phrase = await phraseRepository.findRandom({ isDrawn: false });

      expect(phrase).toBeDefined();
      expect(phrase?.isDrawn).toBe(false);
    });
  });
});
