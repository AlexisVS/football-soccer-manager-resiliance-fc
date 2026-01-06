import type {
  CreateDrawInput,
  Draw,
  DrawWithPhrase,
} from '@resiliance-fc/shared';

export interface IDrawRepository {
  findAll: (sessionName?: string) => Promise<DrawWithPhrase[]>;
  findById: (id: number) => Promise<DrawWithPhrase | null>;
  findLatest: (limit?: number) => Promise<DrawWithPhrase[]>;
  create: (data: CreateDrawInput) => Promise<Draw>;
  delete: (id: number) => Promise<boolean>;
  deleteBySession: (sessionName: string) => Promise<number>;
  count: (sessionName?: string) => Promise<number>;
  getSessions: () => Promise<string[]>;
}
