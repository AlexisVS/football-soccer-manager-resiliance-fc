import type {
  CreatePhraseInput,
  Phrase,
  PhraseFilters,
  PhraseWithTeam,
  UpdatePhraseInput,
} from '@resiliance-fc/shared';

export interface IPhraseRepository {
  findAll: (filters?: PhraseFilters) => Promise<PhraseWithTeam[]>;
  findById: (id: number) => Promise<PhraseWithTeam | null>;
  findRandom: (filters?: PhraseFilters) => Promise<PhraseWithTeam | null>;
  create: (data: CreatePhraseInput) => Promise<Phrase>;
  update: (id: number, data: UpdatePhraseInput) => Promise<Phrase | null>;
  delete: (id: number) => Promise<boolean>;
  count: (filters?: PhraseFilters) => Promise<number>;
  resetDrawnStatus: () => Promise<number>;
  markAsDrawn: (id: number) => Promise<Phrase | null>;
}
