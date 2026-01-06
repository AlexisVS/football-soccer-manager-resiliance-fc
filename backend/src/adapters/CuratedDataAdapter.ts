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

interface CuratedTeam {
  id: string;
  name: string;
  shortName: string;
  country: string;
  league: string;
  logoUrl: string;
}

interface CuratedData {
  teams: CuratedTeam[];
  source: string;
  lastUpdated: string;
}

export class CuratedDataAdapter implements IFootballApiAdapter {
  readonly name = 'curated-data';
  private readonly dataFile: string;
  private readonly imagesDir: string;

  constructor() {
    this.dataFile = join(__dirname, '..', 'seeders', 'data', 'teams.json');
    this.imagesDir = join(__dirname, '..', '..', 'public', 'images', 'teams');
  }

  async getTeams(): Promise<ApiTeam[]> {
    const data = await this.loadData();
    return data.teams.map((team) => ({
      id: team.id,
      name: team.name,
      shortName: team.shortName,
      country: team.country,
      league: team.league,
      logoUrl: team.logoUrl,
    }));
  }

  async getLeagues(): Promise<ApiLeague[]> {
    const data = await this.loadData();
    const leaguesMap = new Map<string, ApiLeague>();

    for (const team of data.teams) {
      if (!leaguesMap.has(team.league)) {
        leaguesMap.set(team.league, {
          id: team.league.toLowerCase().replace(/\s+/g, '-'),
          name: team.league,
          country: team.country,
        });
      }
    }

    return Array.from(leaguesMap.values());
  }

  async downloadLogo(url: string, teamId: string): Promise<string> {
    if (!url) {return '';}

    try {
      // Ensure directory exists
      if (!existsSync(this.imagesDir)) {
        await mkdir(this.imagesDir, { recursive: true });
      }

      // Get extension from URL
      const urlPath = new URL(url).pathname;
      const extension = urlPath.split('.').pop() ?? 'svg';
      const filename = `${teamId}.${extension}`;
      const localPath = join(this.imagesDir, filename);

      // Check if already downloaded
      if (existsSync(localPath)) {
        console.log(`Logo already exists: ${filename}`);
        return `/public/images/teams/${filename}`;
      }

      console.log(`Downloading logo for ${teamId}...`);

      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Resiliance-FC-Seeder/1.0 (Educational Football Game)',
        },
      });

      if (!response.ok) {
        console.error(`Failed to download ${teamId}: ${response.status.toString()} ${response.statusText}`);
        return url; // Return original URL as fallback
      }

      const buffer = await response.arrayBuffer();
      await writeFile(localPath, Buffer.from(buffer));

      console.log(`Downloaded: ${filename}`);
      return `/public/images/teams/${filename}`;
    } catch (error) {
      console.error(`Failed to download logo for team ${teamId}:`, error);
      return url; // Return original URL as fallback
    }
  }

  async isAvailable(): Promise<boolean> {
    return existsSync(this.dataFile);
  }

  private async loadData(): Promise<CuratedData> {
    const content = await readFile(this.dataFile, 'utf-8');
    return JSON.parse(content) as CuratedData;
  }
}
