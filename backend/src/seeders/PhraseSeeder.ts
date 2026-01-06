import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ITeamRepository } from '../repositories/interfaces/ITeamRepository.js';
import type { IPhraseRepository } from '../repositories/interfaces/IPhraseRepository.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

type SupportedLanguage = 'fr' | 'en' | 'es' | 'de' | 'it';

interface PhraseData {
  id: string;
  translations: Record<SupportedLanguage, string>;
}

interface PhrasesJson {
  phrases: PhraseData[];
}

export class PhraseSeeder {
  private readonly dataPath: string;

  constructor(
    private readonly teamRepository: ITeamRepository,
    private readonly phraseRepository: IPhraseRepository,
  ) {
    this.dataPath = join(__dirname, 'data', 'phrases.json');
  }

  async seed(options: {
    language?: SupportedLanguage;
    author?: string;
    clearExisting?: boolean;
  } = {}): Promise<{ count: number; language: string }> {
    const language = options.language ?? 'fr';
    const author = options.author ?? 'Resiliance FC Bot';
    const clearExisting = options.clearExisting ?? false;

    console.log(`Starting phrase seeding (language: ${language})...`);

    // Load phrases data
    const jsonData = await readFile(this.dataPath, 'utf-8');
    const phrasesData = JSON.parse(jsonData) as PhrasesJson;
    console.log(`Loaded ${phrasesData.phrases.length.toString()} phrases from JSON`);

    // Get all teams
    const teams = await this.teamRepository.findAll();
    if (teams.length === 0) {
      throw new Error('No teams found in database. Please run team seeder first.');
    }
    console.log(`Found ${teams.length.toString()} teams in database`);

    // Clear existing phrases if requested
    if (clearExisting) {
      console.log('Clearing existing phrases...');
      await this.phraseRepository.resetDrawnStatus();
      // Note: We don't delete phrases, just reset drawn status
    }

    // Shuffle teams for random assignment
    const shuffledTeams = this.shuffleArray([...teams]);

    // Insert phrases with random team assignment
    let insertedCount = 0;
    for (let i = 0; i < phrasesData.phrases.length; i++) {
      const phraseData = phrasesData.phrases[i];
      if (!phraseData) {continue;}

      const content = phraseData.translations[language];
      if (!content) {
        console.warn(`Missing ${language} translation for phrase ${phraseData.id}`);
        continue;
      }

      // Assign team in round-robin fashion
      const team = shuffledTeams[i % shuffledTeams.length];
      if (!team) {continue;}

      // Check if this phrase already exists for this team
      const existingPhrases = await this.phraseRepository.findAll({
        teamId: team.id,
      });

      const alreadyExists = existingPhrases.some(
        (p) => p.content === content
      );

      if (!alreadyExists) {
        await this.phraseRepository.create({
          teamId: team.id,
          content,
          author,
        });
        insertedCount++;
        console.log(`[${insertedCount.toString()}] Added: "${content.slice(0, 50)}..." → ${team.shortName ?? team.name}`);
      }
    }

    console.log(`Phrase seeding complete. Inserted ${insertedCount.toString()} phrases.`);

    return {
      count: insertedCount,
      language,
    };
  }

  /**
   * Seed phrases for all languages (useful for multilingual support)
   */
  async seedAllLanguages(options: {
    author?: string;
    clearExisting?: boolean;
  } = {}): Promise<{ counts: Record<SupportedLanguage, number> }> {
    const languages: SupportedLanguage[] = ['fr', 'en', 'es', 'de', 'it'];
    const counts: Record<SupportedLanguage, number> = {
      fr: 0,
      en: 0,
      es: 0,
      de: 0,
      it: 0,
    };

    for (const language of languages) {
      const result = await this.seed({
        language,
        author: options.author,
        clearExisting: options.clearExisting && language === 'fr', // Only clear on first
      });
      counts[language] = result.count;
    }

    return { counts };
  }

  private shuffleArray<T>(array: T[]): T[] {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = result[i];
      const itemJ = result[j];
      if (temp !== undefined && itemJ !== undefined) {
        result[i] = itemJ;
        result[j] = temp;
      }
    }
    return result;
  }
}
