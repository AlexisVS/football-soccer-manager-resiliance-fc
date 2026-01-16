import Fastify from 'fastify';
import cors from '@fastify/cors';
import fastifyStatic from '@fastify/static';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync, mkdirSync } from 'node:fs';

import { closeDatabase, getDatabase } from './db/index.js';
import { DrawRepository, PhraseRepository, TeamRepository } from './repositories/index.js';
import { teamRoutes } from './routes/teams.js';
import { phraseRoutes } from './routes/phrases.js';
import { drawRoutes } from './routes/draw.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

const HOST = process.env['HOST'] ?? '0.0.0.0';
const PORT = Number(process.env['PORT'] ?? 3000);

async function main() {
  // Ensure data directory exists
  const dataDir = join(__dirname, '..', 'data');
  if (!existsSync(dataDir)) {
    mkdirSync(dataDir, { recursive: true });
  }

  // Ensure images directory exists
  const imagesDir = join(__dirname, '..', 'public', 'images', 'teams');
  if (!existsSync(imagesDir)) {
    mkdirSync(imagesDir, { recursive: true });
  }

  const fastify = Fastify({
    logger: {
      level: process.env['LOG_LEVEL'] ?? 'info',
    },
  });

  // Register plugins
  await fastify.register(cors, {
    origin: process.env['CORS_ORIGIN'] ?? 'http://localhost:5173',
    credentials: true,
  });

  await fastify.register(fastifyStatic, {
    root: join(__dirname, '..', 'public'),
    prefix: '/public/',
  });

  // Serve frontend static files in production mode
  const isProduction = process.env['NODE_ENV'] === 'production';
  const frontendDistPath = join(__dirname, '..', '..', 'frontend', 'dist');

  if (isProduction) {
    await fastify.register(fastifyStatic, {
      root: frontendDistPath,
      prefix: '/',
      decorateReply: false, // Already decorated by first registration
    });

    // SPA fallback: serve index.html for non-API, non-static routes
    fastify.setNotFoundHandler(async (request, reply) => {
      // If it's an API route, return 404 JSON
      if (request.url.startsWith('/api/') || request.url.startsWith('/public/')) {
        return reply.status(404).send({ error: 'Not Found' });
      }
      // For all other routes, serve the SPA
      return reply.sendFile('index.html', frontendDistPath);
    });
  }

  // Initialize database and repositories
  const db = getDatabase();
  const teamRepository = new TeamRepository(db);
  const phraseRepository = new PhraseRepository(db);
  const drawRepository = new DrawRepository(db);

  // Decorate fastify with repositories
  fastify.decorate('teamRepository', teamRepository);
  fastify.decorate('phraseRepository', phraseRepository);
  fastify.decorate('drawRepository', drawRepository);

  // Register routes
  await fastify.register(teamRoutes, { prefix: '/api/teams' });
  await fastify.register(phraseRoutes, { prefix: '/api/phrases' });
  await fastify.register(drawRoutes, { prefix: '/api/draw' });

  // Health check
  fastify.get('/health', async () => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  });

  // Stats endpoint
  fastify.get('/api/stats', async () => {
    const [teamsCount, phrasesTotal, phrasesDrawn, drawsCount] = await Promise.all([
      teamRepository.count(),
      phraseRepository.count(),
      phraseRepository.count({ isDrawn: true }),
      drawRepository.count(),
    ]);

    return {
      data: {
        teams: teamsCount,
        phrases: phrasesTotal,
        phrasesDrawn,
        draws: drawsCount,
      },
    };
  });

  // Graceful shutdown
  const shutdown = async () => {
    fastify.log.info('Shutting down...');
    await fastify.close();
    closeDatabase();
    process.exit(0);
  };

  process.on('SIGINT', () => void shutdown());
  process.on('SIGTERM', () => void shutdown());

  try {
    await fastify.listen({ host: HOST, port: PORT });
    fastify.log.info(`Server running at http://${HOST}:${PORT}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

void main();
