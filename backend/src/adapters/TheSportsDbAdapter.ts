import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type {
  ApiLeague,
  ApiTeam,
  IFootballApiAdapter,
} from './interfaces/IFootballApiAdapter.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

interface SportsDbTeam {
  idTeam: string;
  strTeam: string;
  strTeamShort: string | null;
  strCountry: string;
  strLeague: string;
  strBadge: string | null;
}

interface SportsDbTeamsResponse {
  teams: SportsDbTeam[] | null;
}

// TheSportsDB league IDs for major football leagues
const LEAGUES = [
  // Big 5 European Leagues
  { id: '4328', name: 'English Premier League', country: 'England' },
  { id: '4335', name: 'La Liga', country: 'Spain' },
  { id: '4331', name: 'German Bundesliga', country: 'Germany' },
  { id: '4332', name: 'Italian Serie A', country: 'Italy' },
  { id: '4334', name: 'French Ligue 1', country: 'France' },
  // Other major leagues
  { id: '4337', name: 'Dutch Eredivisie', country: 'Netherlands' },
  { id: '4344', name: 'Portuguese Primeira Liga', country: 'Portugal' },
  { id: '4355', name: 'Belgian Pro League', country: 'Belgium' },
  { id: '4359', name: 'Scottish Premiership', country: 'Scotland' },
  // Champions League
  { id: '4480', name: 'UEFA Champions League', country: 'Europe' },
];

export class TheSportsDbAdapter implements IFootballApiAdapter {
  readonly name = 'thesportsdb.com';
  // Free API key (default for public use)
  private readonly apiKey = '3';
  private readonly baseUrl = 'https://www.thesportsdb.com/api/v1/json';
  private readonly imagesDir: string;

  constructor() {
    this.imagesDir = join(__dirname, '..', '..', 'public', 'images', 'teams');
  }

  async getTeams(leagueId?: string): Promise<ApiTeam[]> {
    const leaguesToFetch = leagueId
      ? LEAGUES.filter((l) => l.id === leagueId)
      : LEAGUES;

    const allTeams: ApiTeam[] = [];
    const seenTeamIds = new Set<string>();

    for (const league of leaguesToFetch) {
      try {
        console.log(`Fetching teams for ${league.name}...`);

        const response = await fetch(
          `${this.baseUrl}/${this.apiKey}/lookup_all_teams.php?id=${league.id}`,
        );

        if (!response.ok) {
          console.error(`Failed to fetch ${league.name}: ${response.status.toString()}`);
          continue;
        }

        const data = (await response.json()) as SportsDbTeamsResponse;

        if (data.teams) {
          for (const team of data.teams) {
            // Avoid duplicates (teams can be in multiple competitions)
            if (seenTeamIds.has(team.idTeam)) {continue;}
            seenTeamIds.add(team.idTeam);

            allTeams.push({
              id: team.idTeam,
              name: team.strTeam,
              shortName: team.strTeamShort ?? undefined,
              country: team.strCountry,
              league: league.name,
              logoUrl: team.strBadge ?? undefined,
            });
          }
        }

        // Small delay to be nice to the API
        await this.delay(500);
      } catch (error) {
        console.error(`Error fetching teams for ${league.name}:`, error);
      }
    }

    return allTeams;
  }

  async getLeagues(): Promise<ApiLeague[]> {
    return LEAGUES.map((league) => ({
      id: league.id,
      name: league.name,
      country: league.country,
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

      console.log(`Downloading logo for team ${teamId}...`);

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
    try {
      // Test with a simple request
      const response = await fetch(
        `${this.baseUrl}/${this.apiKey}/lookup_all_teams.php?id=4328`,
      );
      return response.ok;
    } catch {
      return false;
    }
  }

  private async delay(ms: number): Promise<void> {
    await new Promise((resolve) => {
      setTimeout(resolve, ms);
    });
  }
}
