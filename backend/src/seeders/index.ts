import { closeDatabase, getDatabase } from '../db/index.js';
import { TeamRepository } from '../repositories/TeamRepository.js';
import { PhraseRepository } from '../repositories/PhraseRepository.js';
import { TeamSeeder } from './TeamSeeder.js';
import { PhraseSeeder } from './PhraseSeeder.js';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

type SupportedLanguage = 'fr' | 'en' | 'es' | 'de' | 'it';

async function main(): Promise<void> {
  console.log('='.repeat(50));
  console.log('Resiliance FC - Database Seeder');
  console.log('='.repeat(50));

  const db = getDatabase();

  // Run migrations
  console.log('\nRunning migrations...');
  migrate(db, { migrationsFolder: join(__dirname, '..', 'db', 'migrations') });
  console.log('Migrations complete.');

  // Initialize repository
  const teamRepository = new TeamRepository(db);

  // Check if we should use API or demo data
  const useDemo = process.argv.includes('--demo');
  const downloadLogos = !process.argv.includes('--no-logos');
  const seedPhrases = process.argv.includes('--phrases');
  const phrasesOnly = process.argv.includes('--phrases-only');

  // Get language from args (--lang=fr, --lang=en, etc.)
  const langArg = process.argv.find((arg) => arg.startsWith('--lang='));
  const language = (langArg?.split('=')[1] ?? 'fr') as SupportedLanguage;

  // Seed teams (unless phrases-only)
  if (!phrasesOnly) {
    if (useDemo) {
      console.log('\nUsing demo data (no API required)...');
      await seedDemoData(teamRepository);
    } else {
      console.log('\nAttempting to fetch from API...');
      const seeder = new TeamSeeder(db, teamRepository);

      try {
        const result = await seeder.seed(downloadLogos);
        console.log(`\nSuccessfully seeded ${result.count.toString()} teams from ${result.source}`);
      } catch (error) {
        console.error('\nAPI seeding failed:', error);
        console.log('\nFalling back to demo data...');
        await seedDemoData(teamRepository);
      }
    }
  }

  // Seed phrases if requested
  if (seedPhrases || phrasesOnly) {
    console.log(`\n${  '-'.repeat(50)}`);
    console.log('Seeding phrases...');
    const phraseRepository = new PhraseRepository(db);
    const phraseSeeder = new PhraseSeeder(teamRepository, phraseRepository);

    try {
      const result = await phraseSeeder.seed({
        language,
        author: 'Resiliance FC Bot',
      });
      console.log(`\nSuccessfully seeded ${result.count.toString()} phrases in ${result.language}`);
    } catch (error) {
      console.error('\nPhrase seeding failed:', error);
    }
  }

  closeDatabase();
  console.log(`\n${  '='.repeat(50)}`);
  console.log('Seeding complete!');
  console.log('='.repeat(50));
}

async function seedDemoData(teamRepository: TeamRepository): Promise<void> {
  const demoTeams = [
    // Premier League
    { name: 'Manchester United', shortName: 'Man Utd', country: 'England', league: 'Premier League' },
    { name: 'Liverpool FC', shortName: 'Liverpool', country: 'England', league: 'Premier League' },
    { name: 'Arsenal FC', shortName: 'Arsenal', country: 'England', league: 'Premier League' },
    { name: 'Chelsea FC', shortName: 'Chelsea', country: 'England', league: 'Premier League' },
    { name: 'Manchester City', shortName: 'Man City', country: 'England', league: 'Premier League' },
    { name: 'Tottenham Hotspur', shortName: 'Spurs', country: 'England', league: 'Premier League' },
    // La Liga
    { name: 'Real Madrid CF', shortName: 'Real Madrid', country: 'Spain', league: 'La Liga' },
    { name: 'FC Barcelona', shortName: 'Barcelona', country: 'Spain', league: 'La Liga' },
    { name: 'Atlético Madrid', shortName: 'Atlético', country: 'Spain', league: 'La Liga' },
    { name: 'Sevilla FC', shortName: 'Sevilla', country: 'Spain', league: 'La Liga' },
    // Serie A
    { name: 'Juventus FC', shortName: 'Juventus', country: 'Italy', league: 'Serie A' },
    { name: 'AC Milan', shortName: 'Milan', country: 'Italy', league: 'Serie A' },
    { name: 'Inter Milan', shortName: 'Inter', country: 'Italy', league: 'Serie A' },
    { name: 'AS Roma', shortName: 'Roma', country: 'Italy', league: 'Serie A' },
    { name: 'SSC Napoli', shortName: 'Napoli', country: 'Italy', league: 'Serie A' },
    // Bundesliga
    { name: 'Bayern Munich', shortName: 'Bayern', country: 'Germany', league: 'Bundesliga' },
    { name: 'Borussia Dortmund', shortName: 'Dortmund', country: 'Germany', league: 'Bundesliga' },
    { name: 'RB Leipzig', shortName: 'Leipzig', country: 'Germany', league: 'Bundesliga' },
    { name: 'Bayer Leverkusen', shortName: 'Leverkusen', country: 'Germany', league: 'Bundesliga' },
    // Ligue 1
    { name: 'Paris Saint-Germain', shortName: 'PSG', country: 'France', league: 'Ligue 1' },
    { name: 'Olympique Marseille', shortName: 'Marseille', country: 'France', league: 'Ligue 1' },
    { name: 'Olympique Lyon', shortName: 'Lyon', country: 'France', league: 'Ligue 1' },
    { name: 'AS Monaco', shortName: 'Monaco', country: 'France', league: 'Ligue 1' },
    // Belgian Pro League
    { name: 'Club Brugge KV', shortName: 'Club Brugge', country: 'Belgium', league: 'Belgian Pro League' },
    { name: 'RSC Anderlecht', shortName: 'Anderlecht', country: 'Belgium', league: 'Belgian Pro League' },
    { name: 'KRC Genk', shortName: 'Genk', country: 'Belgium', league: 'Belgian Pro League' },
    { name: 'Standard Liège', shortName: 'Standard', country: 'Belgium', league: 'Belgian Pro League' },
    { name: 'Royal Antwerp FC', shortName: 'Antwerp', country: 'Belgium', league: 'Belgian Pro League' },
    // Eredivisie
    { name: 'AFC Ajax', shortName: 'Ajax', country: 'Netherlands', league: 'Eredivisie' },
    { name: 'PSV Eindhoven', shortName: 'PSV', country: 'Netherlands', league: 'Eredivisie' },
    { name: 'Feyenoord Rotterdam', shortName: 'Feyenoord', country: 'Netherlands', league: 'Eredivisie' },
    // Portuguese
    { name: 'SL Benfica', shortName: 'Benfica', country: 'Portugal', league: 'Primeira Liga' },
    { name: 'FC Porto', shortName: 'Porto', country: 'Portugal', league: 'Primeira Liga' },
    { name: 'Sporting CP', shortName: 'Sporting', country: 'Portugal', league: 'Primeira Liga' },
  ];

  console.log(`Inserting ${demoTeams.length.toString()} demo teams...`);

  for (const team of demoTeams) {
    const existing = await teamRepository.findByApiId(`demo-${team.shortName}`, 'demo');
    if (!existing) {
      await teamRepository.create({
        ...team,
        apiId: `demo-${team.shortName}`,
        apiSource: 'demo',
      });
    }
  }

  console.log('Demo data seeded successfully!');
}

void main();
