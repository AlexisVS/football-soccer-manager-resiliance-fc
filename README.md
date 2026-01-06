# Resiliance FC

A web application for a fun game among friends around football. Choose clubs, create phrases linked to teams, and draw them randomly with spectacular animations!

## Features

- **Team Management** - Browse a database of clubs with logos, filter by country and league
- **Custom Phrases** - Associate phrases with your favorite teams
- **Animated Draw** - Fortune wheel with confetti and sound effects
- **History** - View draw history by session
- **Multilingual** - Interface available in FR, EN, DE, IT, ES
- **Responsive** - Mobile-optimized with smooth scroll (Lenis)

## Tech Stack

### Backend
- **Runtime**: Node.js + TypeScript
- **Framework**: Fastify
- **ORM**: Drizzle ORM
- **Database**: SQLite

### Frontend
- **Framework**: React 18 + TypeScript
- **Bundler**: Vite
- **Styling**: Tailwind CSS v4 (OKLCH colors)
- **Animations**: Framer Motion
- **Smooth Scroll**: Lenis
- **i18n**: react-i18next

## Installation

### Prerequisites
- Node.js 18+
- npm 9+

### Quick Setup

```bash
./init.sh
```

Or manually:

```bash
# Install dependencies
npm install

# Build shared types
npm run build -w shared

# Create database
npm run db:generate -w backend
npm run db:migrate -w backend

# Seed with data (optional)
npm run seed -w backend
npm run seed:phrases:fr -w backend
```

## Usage

### Start the Application

```bash
./start.sh
```

Or manually:

```bash
# Terminal 1 - Backend (port 3000)
npm run dev -w backend

# Terminal 2 - Frontend (port 5173)
npm run dev -w frontend
```

### Stop the Application

```bash
./stop.sh
```

### Access

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000

## Scripts

| Script | Description |
|--------|-------------|
| `./init.sh` | Full installation (dependencies, migrations, seed) |
| `./start.sh` | Start backend and frontend |
| `./stop.sh` | Stop the application |
| `npm run dev -w backend` | Run backend in dev mode |
| `npm run dev -w frontend` | Run frontend in dev mode |
| `npm run build` | Production build |
| `npm run lint` | Check code with ESLint |
| `npm run typecheck` | Check TypeScript types |
| `npm run test` | Run tests |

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
│   └── data/                  # SQLite database and logos
│
├── frontend/
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── pages/             # Application pages
│   │   ├── hooks/             # Custom hooks
│   │   ├── services/          # API calls
│   │   ├── contexts/          # React contexts (Sound, etc.)
│   │   ├── i18n/              # Translations
│   │   └── types/             # TypeScript types
│   └── public/
│       └── images/            # Assets (stadium, logos)
│
├── shared/                    # Shared types backend/frontend
│
├── init.sh                    # Installation script
├── start.sh                   # Startup script
└── stop.sh                    # Shutdown script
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

## Configuration

### Environment Variables

```env
# Backend
PORT=3000
DATABASE_URL=./data/resiliance.db

# Football APIs (optional for seeder)
FOOTBALL_DATA_API_KEY=your_api_key
```

## License

MIT
