import type {
  CreateTeamInput,
  Team,
  TeamFilters,
  UpdateTeamInput,
} from '@resiliance-fc/shared';

export interface ITeamRepository {
  findAll: (filters?: TeamFilters) => Promise<Team[]>;
  findById: (id: number) => Promise<Team | null>;
  findByApiId: (apiId: string, apiSource: string) => Promise<Team | null>;
  create: (data: CreateTeamInput) => Promise<Team>;
  createMany: (data: CreateTeamInput[]) => Promise<Team[]>;
  update: (id: number, data: UpdateTeamInput) => Promise<Team | null>;
  delete: (id: number) => Promise<boolean>;
  count: (filters?: TeamFilters) => Promise<number>;
  getCountries: () => Promise<string[]>;
  getLeagues: () => Promise<string[]>;
}
