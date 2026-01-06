import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ApiTeam, IFootballApiAdapter } from '../adapters/interfaces/IFootballApiAdapter.js';
import { LocalFallbackAdapter } from '../adapters/FootballDataOrgAdapter.js';
import { TheSportsDbAdapter } from '../adapters/TheSportsDbAdapter.js';
import { CuratedDataAdapter } from '../adapters/CuratedDataAdapter.js';
import type { ITeamRepository } from '../repositories/interfaces/ITeamRepository.js';
import type { DatabaseConnection } from '../db/index.js';
import { seederHistory } from '../db/schema.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

export class TeamSeeder {
  private readonly historyDir: string;
  private readonly adapters: IFootballApiAdapter[];

  constructor(
    private readonly db: DatabaseConnection,
    private readonly teamRepository: ITeamRepository,
  ) {
    this.historyDir = join(__dirname, 'history');
    this.adapters = [
      new CuratedDataAdapter(), // Curated data with Wikipedia logos
      new TheSportsDbAdapter(), // Free API as fallback
      new LocalFallbackAdapter(),
    ];
  }

  async seed(downloadLogos: boolean = true): Promise<{ count: number; source: string }> {
    console.log('Starting team seeding...');

    // Find available adapter
    let selectedAdapter: IFootballApiAdapter | null = null;
    for (const adapter of this.adapters) {
      const available = await adapter.isAvailable();
      if (available) {
        selectedAdapter = adapter;
        console.log(`Using adapter: ${adapter.name}`);
        break;
      }
    }

    if (!selectedAdapter) {
      throw new Error('No adapter available. Please configure an API key or provide seed data.');
    }

    // Fetch teams
    console.log('Fetching teams...');
    const apiTeams = await selectedAdapter.getTeams();
    console.log(`Fetched ${apiTeams.length.toString()} teams`);

    if (apiTeams.length === 0) {
      throw new Error('No teams fetched from API');
    }

    // Download logos if requested
    if (downloadLogos && selectedAdapter.name !== 'local-fallback') {
      console.log('Downloading logos...');
      for (const team of apiTeams) {
        if (team.logoUrl) {
          team.logoUrl = await selectedAdapter.downloadLogo(team.logoUrl, team.id);
        }
      }
    }

    // Save to history
    await this.saveHistory(apiTeams, selectedAdapter.name);

    // Insert teams into database
    console.log('Inserting teams into database...');
    let insertedCount = 0;

    for (const apiTeam of apiTeams) {
      // Check if team already exists
      const existing = await this.teamRepository.findByApiId(apiTeam.id, selectedAdapter.name);

      if (existing) {
        // Update existing team
        await this.teamRepository.update(existing.id, {
          name: apiTeam.name,
          shortName: apiTeam.shortName,
          country: apiTeam.country,
          league: apiTeam.league,
          logoLocalPath: apiTeam.logoUrl, // logoUrl now contains local path after download
        });
      } else {
        // Create new team
        await this.teamRepository.create({
          name: apiTeam.name,
          shortName: apiTeam.shortName,
          country: apiTeam.country,
          league: apiTeam.league,
          logoUrl: apiTeam.logoUrl,
          logoLocalPath: apiTeam.logoUrl,
          apiId: apiTeam.id,
          apiSource: selectedAdapter.name,
        });
        insertedCount++;
      }
    }

    // Save seeder history to database
    await this.db.insert(seederHistory).values({
      seederName: 'TeamSeeder',
      apiSource: selectedAdapter.name,
      teamsCount: apiTeams.length,
      dataSnapshot: JSON.stringify({ teams: apiTeams }),
    });

    console.log(`Seeding complete. Inserted ${insertedCount.toString()} new teams.`);

    return {
      count: apiTeams.length,
      source: selectedAdapter.name,
    };
  }

  private async saveHistory(teams: ApiTeam[], source: string): Promise<void> {
    try {
      if (!existsSync(this.historyDir)) {
        await mkdir(this.historyDir, { recursive: true });
      }

      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `teams-${source}-${timestamp}.json`;
      const filepath = join(this.historyDir, filename);

      await writeFile(
        filepath,
        JSON.stringify({ teams, source, timestamp: new Date().toISOString() }, null, 2),
      );

      console.log(`History saved to ${filename}`);
    } catch (error) {
      console.error('Failed to save history:', error);
    }
  }
}
