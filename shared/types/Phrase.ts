import type { Team } from './Team.js';

export interface Phrase {
  id: number;
  teamId: number;
  content: string;
  author: string | null;
  isDrawn: boolean;
  drawnAt: Date | null;
  createdAt: Date;
}

export interface PhraseWithTeam extends Phrase {
  team: Team;
}

export interface CreatePhraseInput {
  teamId: number;
  content: string;
  author?: string;
}

export interface UpdatePhraseInput {
  content?: string;
  author?: string;
  isDrawn?: boolean;
}

export interface PhraseFilters {
  teamId?: number;
  isDrawn?: boolean;
  author?: string;
  excludeAuthor?: string;
}
