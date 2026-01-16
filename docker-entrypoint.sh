#!/bin/sh
set -e

echo "==================================="
echo "  Resiliance FC - Docker Startup"
echo "==================================="

cd /app

# Ensure directories exist
mkdir -p backend/data backend/public/images/teams

DB_PATH="${DATABASE_PATH:-/app/backend/data/resiliance-fc.db}"

echo ""
echo "Database path: $DB_PATH"

# Run migrations using Node.js
echo ""
echo "Running database migrations..."
node --experimental-specifier-resolution=node -e "
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import Database from 'better-sqlite3';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const dbPath = process.env.DATABASE_PATH || '/app/backend/data/resiliance-fc.db';
console.log('Connecting to database:', dbPath);

const sqlite = new Database(dbPath);
sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');

const db = drizzle(sqlite);
migrate(db, { migrationsFolder: '/app/backend/src/db/migrations' });

sqlite.close();
console.log('Migrations complete.');
"

# Check if database needs seeding (only if teams table is empty)
echo ""
echo "Checking if seeding is required..."

TEAM_COUNT=$(sqlite3 "$DB_PATH" "SELECT COUNT(*) FROM teams;" 2>/dev/null || echo "0")

if [ "$TEAM_COUNT" = "0" ]; then
  echo "Database is empty (0 teams), running seeders..."

  # Run the seeder with demo data
  node --experimental-specifier-resolution=node -e "
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import Database from 'better-sqlite3';
import * as schema from './backend/dist/db/schema.js';

const dbPath = process.env.DATABASE_PATH || '/app/backend/data/resiliance-fc.db';
const sqlite = new Database(dbPath);
sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');

const db = drizzle(sqlite, { schema });

// Demo teams data
const demoTeams = [
  { name: 'Manchester United', shortName: 'MUN', country: 'England', league: 'Premier League', apiId: 'demo-mun', apiSource: 'demo' },
  { name: 'Liverpool FC', shortName: 'LIV', country: 'England', league: 'Premier League', apiId: 'demo-liv', apiSource: 'demo' },
  { name: 'Arsenal FC', shortName: 'ARS', country: 'England', league: 'Premier League', apiId: 'demo-ars', apiSource: 'demo' },
  { name: 'Chelsea FC', shortName: 'CHE', country: 'England', league: 'Premier League', apiId: 'demo-che', apiSource: 'demo' },
  { name: 'Manchester City', shortName: 'MCI', country: 'England', league: 'Premier League', apiId: 'demo-mci', apiSource: 'demo' },
  { name: 'Tottenham Hotspur', shortName: 'TOT', country: 'England', league: 'Premier League', apiId: 'demo-tot', apiSource: 'demo' },
  { name: 'Real Madrid', shortName: 'RMA', country: 'Spain', league: 'La Liga', apiId: 'demo-rma', apiSource: 'demo' },
  { name: 'FC Barcelona', shortName: 'BAR', country: 'Spain', league: 'La Liga', apiId: 'demo-bar', apiSource: 'demo' },
  { name: 'Atletico Madrid', shortName: 'ATM', country: 'Spain', league: 'La Liga', apiId: 'demo-atm', apiSource: 'demo' },
  { name: 'Bayern Munich', shortName: 'BAY', country: 'Germany', league: 'Bundesliga', apiId: 'demo-bay', apiSource: 'demo' },
  { name: 'Borussia Dortmund', shortName: 'BVB', country: 'Germany', league: 'Bundesliga', apiId: 'demo-bvb', apiSource: 'demo' },
  { name: 'Juventus FC', shortName: 'JUV', country: 'Italy', league: 'Serie A', apiId: 'demo-juv', apiSource: 'demo' },
  { name: 'AC Milan', shortName: 'ACM', country: 'Italy', league: 'Serie A', apiId: 'demo-acm', apiSource: 'demo' },
  { name: 'Inter Milan', shortName: 'INT', country: 'Italy', league: 'Serie A', apiId: 'demo-int', apiSource: 'demo' },
  { name: 'Paris Saint-Germain', shortName: 'PSG', country: 'France', league: 'Ligue 1', apiId: 'demo-psg', apiSource: 'demo' },
  { name: 'Olympique Marseille', shortName: 'OM', country: 'France', league: 'Ligue 1', apiId: 'demo-om', apiSource: 'demo' },
];

console.log('Seeding', demoTeams.length, 'teams...');

for (const team of demoTeams) {
  await db.insert(schema.teams).values(team);
}

// Seed some demo phrases
const phrases = [
  'La victoire appartient au plus perseverant.',
  'Un pour tous, tous pour un!',
  'Le football est un jeu simple.',
  'Impossible is nothing.',
  'Just do it!',
  'Together we are stronger.',
  'Never give up.',
  'Champions play as one.',
];

const teamsInDb = await db.select().from(schema.teams);
console.log('Seeding', phrases.length, 'phrases...');

for (let i = 0; i < phrases.length; i++) {
  const team = teamsInDb[i % teamsInDb.length];
  await db.insert(schema.phrases).values({
    teamId: team.id,
    content: phrases[i],
    author: 'Resiliance FC Bot',
  });
}

sqlite.close();
console.log('Seeding complete.');
"

  echo "Seeding complete!"
else
  echo "Database already contains $TEAM_COUNT teams, skipping seed."
fi

echo ""
echo "==================================="
echo "  Starting application..."
echo "==================================="
echo ""

# Execute the main command
exec "$@"
