import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type {
  ApiLeague,
  ApiTeam,
  IFootballApiAdapter,
} from './interfaces/IFootballApiAdapter.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

interface FootballDataTeam {
  id: number;
  name: string;
  shortName: string;
  tla: string;
  crest: string;
}

interface FootballDataCompetition {
  id: number;
  name: string;
  code: string;
  emblem: string;
  area: {
    name: string;
  };
}

interface FootballDataTeamsResponse {
  teams: FootballDataTeam[];
}

interface FootballDataCompetitionsResponse {
  competitions: FootballDataCompetition[];
}

// Free tier competitions on football-data.org
const FREE_COMPETITIONS = [
  { code: 'PL', name: 'Premier League', country: 'England' },
  { code: 'BL1', name: 'Bundesliga', country: 'Germany' },
  { code: 'SA', name: 'Serie A', country: 'Italy' },
  { code: 'PD', name: 'La Liga', country: 'Spain' },
  { code: 'FL1', name: 'Ligue 1', country: 'France' },
  { code: 'DED', name: 'Eredivisie', country: 'Netherlands' },
  { code: 'PPL', name: 'Primeira Liga', country: 'Portugal' },
  { code: 'CL', name: 'Champions League', country: 'Europe' },
  { code: 'EC', name: 'European Championship', country: 'Europe' },
  { code: 'WC', name: 'World Cup', country: 'World' },
];

export class FootballDataOrgAdapter implements IFootballApiAdapter {
  readonly name = 'football-data.org';
  private readonly apiKey: string;
  private readonly baseUrl = 'https://api.football-data.org/v4';
  private readonly imagesDir: string;

  constructor(apiKey?: string) {
    this.apiKey = apiKey ?? process.env['FOOTBALL_DATA_API_KEY'] ?? '';
    this.imagesDir = join(__dirname, '..', '..', 'public', 'images', 'teams');
  }

  async getTeams(leagueCode?: string): Promise<ApiTeam[]> {
    const competitions = leagueCode
      ? [{ code: leagueCode, name: '', country: '' }]
      : FREE_COMPETITIONS;

    const allTeams: ApiTeam[] = [];

    for (const competition of competitions) {
      try {
        const response = await this.fetchWithRateLimit<FootballDataTeamsResponse>(
          `/competitions/${competition.code}/teams`,
        );

        const teams = response.teams.map((team): ApiTeam => ({
          id: team.id.toString(),
          name: team.name,
          shortName: team.shortName ?? team.tla,
          country: competition.country,
          league: competition.name,
          logoUrl: team.crest,
        }));

        allTeams.push(...teams);

        // Respect rate limit (10 requests per minute for free tier)
        await this.delay(6000);
      } catch (error) {
        console.error(`Failed to fetch teams for ${competition.code}:`, error);
      }
    }

    return allTeams;
  }

  async getLeagues(): Promise<ApiLeague[]> {
    const response = await this.fetchWithRateLimit<FootballDataCompetitionsResponse>(
      '/competitions',
    );

    return response.competitions
      .filter((comp) => FREE_COMPETITIONS.some((fc) => fc.code === comp.code))
      .map((comp): ApiLeague => ({
        id: comp.id.toString(),
        name: comp.name,
        country: comp.area.name,
        logoUrl: comp.emblem,
      }));
  }

  async downloadLogo(url: string, teamId: string): Promise<string> {
    if (!url) {return '';}

    try {
      // Ensure directory exists
      if (!existsSync(this.imagesDir)) {
        await mkdir(this.imagesDir, { recursive: true });
      }

      const extension = url.split('.').pop()?.split('?')[0] ?? 'png';
      const filename = `${teamId}.${extension}`;
      const localPath = join(this.imagesDir, filename);

      // Check if already downloaded
      if (existsSync(localPath)) {
        return `/public/images/teams/${filename}`;
      }

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to download: ${response.status.toString()}`);
      }

      const buffer = await response.arrayBuffer();
      await writeFile(localPath, Buffer.from(buffer));

      return `/public/images/teams/${filename}`;
    } catch (error) {
      console.error(`Failed to download logo for team ${teamId}:`, error);
      return '';
    }
  }

  async isAvailable(): Promise<boolean> {
    if (!this.apiKey) {
      console.warn('No API key configured for football-data.org');
      return false;
    }

    try {
      await this.fetchWithRateLimit('/competitions/PL');
      return true;
    } catch {
      return false;
    }
  }

  private async fetchWithRateLimit<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      headers: {
        'X-Auth-Token': this.apiKey,
      },
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status.toString()} ${response.statusText}`);
    }

    return await (response.json() as Promise<T>);
  }

  private async delay(ms: number): Promise<void> {
    await new Promise((resolve) => {
      setTimeout(resolve, ms);
    });
  }
}

// Fallback adapter that uses local JSON files
export class LocalFallbackAdapter implements IFootballApiAdapter {
  readonly name = 'local-fallback';
  private readonly historyDir: string;

  constructor() {
    this.historyDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'seeders', 'history');
  }

  async getTeams(): Promise<ApiTeam[]> {
    try {
      const latestFile = await this.getLatestHistoryFile();
      if (!latestFile) {return [];}

      const content = await readFile(latestFile, 'utf-8');
      const data = JSON.parse(content) as { teams: ApiTeam[] };
      return data.teams;
    } catch {
      return [];
    }
  }

  async getLeagues(): Promise<ApiLeague[]> {
    // Return static list of leagues
    return FREE_COMPETITIONS.map((comp): ApiLeague => ({
      id: comp.code,
      name: comp.name,
      country: comp.country,
    }));
  }

  async downloadLogo(): Promise<string> {
    // Local fallback doesn't download new logos
    return '';
  }

  async isAvailable(): Promise<boolean> {
    const latestFile = await this.getLatestHistoryFile();
    return latestFile !== null;
  }

  private async getLatestHistoryFile(): Promise<string | null> {
    try {
      const { readdir } = await import('node:fs/promises');
      const files = await readdir(this.historyDir);
      const jsonFiles = files
        .filter((f) => f.endsWith('.json'))
        .sort()
        .reverse();

      const latest = jsonFiles[0];
      return latest ? join(this.historyDir, latest) : null;
    } catch {
      return null;
    }
  }
}
