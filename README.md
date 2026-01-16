# Resiliance FC

A web application for a fun game among friends around football. Choose clubs, create phrases linked to teams, and draw them randomly with spectacular animations!

## Features

- **Team Management** - Browse a database of clubs with logos, filter by country and league
- **Custom Phrases** - Associate phrases with your favorite teams
- **Animated Draw** - Fortune wheel with confetti and sound effects
- **History** - View draw history by session
- **Multilingual** - Auto-detects browser language (FR, EN, DE, IT, ES)
- **Responsive** - Mobile-optimized with smooth scroll (Lenis)

## Tech Stack

### Backend
- **Runtime**: Node.js 20+ / TypeScript
- **Framework**: Fastify
- **ORM**: Drizzle ORM
- **Database**: SQLite

### Frontend
- **Framework**: React 19 + TypeScript
- **Bundler**: Vite
- **Styling**: Tailwind CSS v4 (OKLCH colors)
- **Animations**: Framer Motion
- **Smooth Scroll**: Lenis
- **i18n**: react-i18next (auto-detection)

### Infrastructure
- **Containerization**: Docker + Docker Compose
- **Volumes**: Persistent data (SQLite DB + team logos)

## Quick Start (Docker)

### Prerequisites
- Docker
- Docker Compose

### One Command Setup

```bash
./start.sh
```

This will:
1. Build the Docker image
2. Run database migrations
3. Seed demo data (only on first run)
4. Start the application

### Access

**http://localhost:3000**

### Commands

| Command | Description |
|---------|-------------|
| `./start.sh` | Build and start the application |
| `./stop.sh` | Stop the application |
| `./init.sh` | Build Docker image only |

### Docker Compose Commands

```bash
# Start (with build)
docker compose up --build

# Start in background
docker compose up -d --build

# View logs
docker compose logs -f

# Stop
docker compose down

# Stop and remove data
docker compose down -v

# Shell access
docker compose exec app sh
```

## Development (without Docker)

### Prerequisites
- Node.js 20+
- npm 9+

### Setup

```bash
# Install dependencies
npm install

# Build shared types
npm run build -w shared

# Run migrations
npm run db:migrate -w backend

# Seed data
npm run seed -w backend

# Start dev servers (backend:3000 + frontend:5173)
npm run dev
```

## Project Structure

```
resiliance-fc/
├── backend/
│   ├── src/
│   │   ├── adapters/          # Football API adapters
│   │   ├── repositories/      # Data access (Repository pattern)
│   │   ├── services/          # Business logic
│   │   ├── routes/            # Fastify API routes
│   │   ├── db/                # Drizzle schema and migrations
│   │   └── seeders/           # Seeders with history
│   └── data/                  # SQLite database
│
├── frontend/
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── pages/             # Application pages
│   │   ├── hooks/             # Custom hooks
│   │   ├── services/          # API calls
│   │   ├── contexts/          # React contexts
│   │   ├── i18n/              # Translations (5 languages)
│   │   └── types/             # TypeScript types
│   └── public/                # Static assets
│
├── shared/                    # Shared types backend/frontend
│
├── Dockerfile                 # Multi-stage build
├── docker-compose.yml         # Container orchestration
├── docker-entrypoint.sh       # Init script (migrations + seed)
├── init.sh                    # Build script
├── start.sh                   # Start script
└── stop.sh                    # Stop script
```

## API Endpoints

### Teams
- `GET /api/teams` - List teams (filters: search, country, league)
- `GET /api/teams/:id` - Team details
- `GET /api/teams/countries` - List of countries
- `GET /api/teams/leagues` - List of leagues

### Phrases
- `GET /api/phrases` - List phrases (filters: teamId, isDrawn, author)
- `POST /api/phrases` - Create a phrase
- `GET /api/phrases/count` - Phrase statistics
- `POST /api/phrases/reset` - Reset all draws

### Draw
- `POST /api/draw` - Perform a draw
- `GET /api/draw/history` - Draw history
- `GET /api/draw/sessions` - List sessions
- `DELETE /api/draw/sessions/:name` - Delete a session

### Health
- `GET /health` - Health check
- `GET /api/stats` - Application statistics

## Configuration

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Server port |
| `HOST` | `0.0.0.0` | Server host |
| `DATABASE_PATH` | `./data/resiliance-fc.db` | SQLite database path |
| `LOG_LEVEL` | `info` | Log level |
| `CORS_ORIGIN` | `*` | CORS origin |

### Docker Volumes

| Volume | Path | Description |
|--------|------|-------------|
| `resiliance-data` | `/app/backend/data` | SQLite database |
| `resiliance-logos` | `/app/backend/public/images/teams` | Team logos |

## License

MIT
