import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import type { IPhraseRepository } from '../repositories/interfaces/IPhraseRepository.js';

declare module 'fastify' {
  interface FastifyInstance {
    phraseRepository: IPhraseRepository;
  }
}

const phraseFiltersSchema = z.object({
  teamId: z.coerce.number().optional(),
  isDrawn: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
  author: z.string().optional(),
});

const createPhraseSchema = z.object({
  teamId: z.number().int().positive(),
  content: z.string().min(1).max(1000),
  author: z.string().max(100).optional(),
});

const updatePhraseSchema = z.object({
  content: z.string().min(1).max(1000).optional(),
  author: z.string().max(100).optional(),
});

export const phraseRoutes: FastifyPluginAsync = async (fastify) => {
  // GET /api/phrases
  fastify.get('/', async (request) => {
    const query = request.query as Record<string, string | undefined>;
    const filters = phraseFiltersSchema.parse(query);
    const phrases = await fastify.phraseRepository.findAll(filters);
    return { data: phrases, count: phrases.length };
  });

  // GET /api/phrases/count
  fastify.get('/count', async (request) => {
    const query = request.query as Record<string, string | undefined>;
    const filters = phraseFiltersSchema.parse(query);
    const total = await fastify.phraseRepository.count();
    const notDrawn = await fastify.phraseRepository.count({ ...filters, isDrawn: false });
    const drawn = await fastify.phraseRepository.count({ ...filters, isDrawn: true });
    return { total, notDrawn, drawn };
  });

  // GET /api/phrases/:id
  fastify.get<{ Params: { id: string } }>('/:id', async (request, reply) => {
    const id = Number(request.params.id);
    if (Number.isNaN(id)) {
      return await reply.status(400).send({ error: 'Invalid ID' });
    }

    const phrase = await fastify.phraseRepository.findById(id);
    if (!phrase) {
      return await reply.status(404).send({ error: 'Phrase not found' });
    }

    return { data: phrase };
  });

  // POST /api/phrases
  fastify.post('/', async (request, reply) => {
    const result = createPhraseSchema.safeParse(request.body);
    if (!result.success) {
      return await reply.status(400).send({ error: result.error.issues });
    }

    const phrase = await fastify.phraseRepository.create(result.data);
    return await reply.status(201).send({ data: phrase });
  });

  // PUT /api/phrases/:id
  fastify.put<{ Params: { id: string } }>('/:id', async (request, reply) => {
    const id = Number(request.params.id);
    if (Number.isNaN(id)) {
      return await reply.status(400).send({ error: 'Invalid ID' });
    }

    const result = updatePhraseSchema.safeParse(request.body);
    if (!result.success) {
      return await reply.status(400).send({ error: result.error.issues });
    }

    const phrase = await fastify.phraseRepository.update(id, result.data);
    if (!phrase) {
      return await reply.status(404).send({ error: 'Phrase not found' });
    }

    return { data: phrase };
  });

  // DELETE /api/phrases/:id
  fastify.delete<{ Params: { id: string } }>('/:id', async (request, reply) => {
    const id = Number(request.params.id);
    if (Number.isNaN(id)) {
      return await reply.status(400).send({ error: 'Invalid ID' });
    }

    const deleted = await fastify.phraseRepository.delete(id);
    if (!deleted) {
      return await reply.status(404).send({ error: 'Phrase not found' });
    }

    return await reply.status(204).send();
  });

  // POST /api/phrases/reset
  fastify.post('/reset', async () => {
    const count = await fastify.phraseRepository.resetDrawnStatus();
    return { message: `Reset ${count} phrases`, count };
  });
};
