import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import type { ITeamRepository } from '../repositories/interfaces/ITeamRepository.js';

declare module 'fastify' {
  interface FastifyInstance {
    teamRepository: ITeamRepository;
  }
}

const teamFiltersSchema = z.object({
  country: z.string().optional(),
  league: z.string().optional(),
  search: z.string().optional(),
});

const createTeamSchema = z.object({
  name: z.string().min(1),
  shortName: z.string().optional(),
  country: z.string().optional(),
  league: z.string().optional(),
  logoUrl: z.string().url().optional(),
});

const updateTeamSchema = z.object({
  name: z.string().min(1).optional(),
  shortName: z.string().optional(),
  country: z.string().optional(),
  league: z.string().optional(),
  logoUrl: z.string().url().optional(),
});

export const teamRoutes: FastifyPluginAsync = async (fastify) => {
  // GET /api/teams
  fastify.get('/', async (request) => {
    const query = request.query as Record<string, string | undefined>;
    const filters = teamFiltersSchema.parse(query);
    const teams = await fastify.teamRepository.findAll(filters);
    return { data: teams, count: teams.length };
  });

  // GET /api/teams/countries
  fastify.get('/countries', async () => {
    const countries = await fastify.teamRepository.getCountries();
    return { data: countries };
  });

  // GET /api/teams/leagues
  fastify.get('/leagues', async () => {
    const leagues = await fastify.teamRepository.getLeagues();
    return { data: leagues };
  });

  // GET /api/teams/:id
  fastify.get<{ Params: { id: string } }>('/:id', async (request, reply) => {
    const id = Number(request.params.id);
    if (Number.isNaN(id)) {
      return await reply.status(400).send({ error: 'Invalid ID' });
    }

    const team = await fastify.teamRepository.findById(id);
    if (!team) {
      return await reply.status(404).send({ error: 'Team not found' });
    }

    return { data: team };
  });

  // POST /api/teams
  fastify.post('/', async (request, reply) => {
    const result = createTeamSchema.safeParse(request.body);
    if (!result.success) {
      return await reply.status(400).send({ error: result.error.issues });
    }

    const team = await fastify.teamRepository.create(result.data);
    return await reply.status(201).send({ data: team });
  });

  // PUT /api/teams/:id
  fastify.put<{ Params: { id: string } }>('/:id', async (request, reply) => {
    const id = Number(request.params.id);
    if (Number.isNaN(id)) {
      return await reply.status(400).send({ error: 'Invalid ID' });
    }

    const result = updateTeamSchema.safeParse(request.body);
    if (!result.success) {
      return await reply.status(400).send({ error: result.error.issues });
    }

    const team = await fastify.teamRepository.update(id, result.data);
    if (!team) {
      return await reply.status(404).send({ error: 'Team not found' });
    }

    return { data: team };
  });

  // DELETE /api/teams/:id
  fastify.delete<{ Params: { id: string } }>('/:id', async (request, reply) => {
    const id = Number(request.params.id);
    if (Number.isNaN(id)) {
      return await reply.status(400).send({ error: 'Invalid ID' });
    }

    const deleted = await fastify.teamRepository.delete(id);
    if (!deleted) {
      return await reply.status(404).send({ error: 'Team not found' });
    }

    return await reply.status(204).send();
  });
};
