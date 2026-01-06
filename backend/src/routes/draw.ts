import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import type { IPhraseRepository } from '../repositories/interfaces/IPhraseRepository.js';
import type { IDrawRepository } from '../repositories/interfaces/IDrawRepository.js';

declare module 'fastify' {
  interface FastifyInstance {
    phraseRepository: IPhraseRepository;
    drawRepository: IDrawRepository;
  }
}

const SEEDER_AUTHOR = 'Resiliance FC Bot';

const drawOptionsSchema = z.object({
  excludeDrawn: z.boolean().default(true),
  teamId: z.number().int().positive().optional(),
  sessionName: z.string().max(100).optional(),
  includeSeederPhrases: z.boolean().default(true),
});

export const drawRoutes: FastifyPluginAsync = async (fastify) => {
  // POST /api/draw - Effectuer un tirage au sort
  fastify.post('/', async (request, reply) => {
    const result = drawOptionsSchema.safeParse(request.body);
    if (!result.success) {
      return await reply.status(400).send({ error: result.error.issues });
    }

    const { excludeDrawn, teamId, sessionName, includeSeederPhrases } = result.data;

    // Find a random phrase
    const phrase = await fastify.phraseRepository.findRandom({
      teamId,
      isDrawn: excludeDrawn ? false : undefined,
      excludeAuthor: includeSeederPhrases ? undefined : SEEDER_AUTHOR,
    });

    if (!phrase) {
      return await reply.status(404).send({
        error: 'No phrases available for draw',
        message: excludeDrawn
          ? 'All phrases have been drawn. Reset to start over.'
          : 'No phrases found matching criteria.',
      });
    }

    // Mark phrase as drawn
    await fastify.phraseRepository.markAsDrawn(phrase.id);

    // Create draw record
    const draw = await fastify.drawRepository.create({
      phraseId: phrase.id,
      sessionName,
    });

    // Get counts (excluding seeder phrases if needed)
    const excludeAuthorFilter = includeSeederPhrases ? undefined : SEEDER_AUTHOR;
    const totalCount = await fastify.phraseRepository.count({ teamId, excludeAuthor: excludeAuthorFilter });
    const remainingCount = await fastify.phraseRepository.count({
      teamId,
      isDrawn: false,
      excludeAuthor: excludeAuthorFilter,
    });

    // Fetch the complete draw with phrase and team
    const drawWithPhrase = await fastify.drawRepository.findById(draw.id);

    return {
      data: {
        draw: drawWithPhrase,
        remainingCount,
        totalCount,
      },
    };
  });

  // GET /api/draw/history - Historique des tirages
  fastify.get('/history', async (request) => {
    const query = request.query as Record<string, string | undefined>;
    const limit = query['limit'] ? Number(query['limit']) : 20;
    const sessionName = query['session'];

    const draws = sessionName
      ? await fastify.drawRepository.findAll(sessionName)
      : await fastify.drawRepository.findLatest(limit);

    return { data: draws, count: draws.length };
  });

  // GET /api/draw/sessions - Liste des sessions
  fastify.get('/sessions', async () => {
    const sessions = await fastify.drawRepository.getSessions();
    return { data: sessions };
  });

  // DELETE /api/draw/session/:name - Supprimer une session
  fastify.delete<{ Params: { name: string } }>(
    '/session/:name',
    async (request, reply) => {
      const { name } = request.params;
      const count = await fastify.drawRepository.deleteBySession(name);

      if (count === 0) {
        return await reply.status(404).send({ error: 'Session not found' });
      }

      return { message: `Deleted ${count} draws from session`, count };
    },
  );

  // GET /api/draw/:id
  fastify.get<{ Params: { id: string } }>('/:id', async (request, reply) => {
    const id = Number(request.params.id);
    if (Number.isNaN(id)) {
      return await reply.status(400).send({ error: 'Invalid ID' });
    }

    const draw = await fastify.drawRepository.findById(id);
    if (!draw) {
      return await reply.status(404).send({ error: 'Draw not found' });
    }

    return { data: draw };
  });
};
