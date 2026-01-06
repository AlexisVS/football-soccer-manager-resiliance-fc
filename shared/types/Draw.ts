import type { PhraseWithTeam } from './Phrase.js';

export interface Draw {
  id: number;
  phraseId: number;
  drawnAt: Date;
  sessionName: string | null;
}

export interface DrawWithPhrase extends Draw {
  phrase: PhraseWithTeam;
}

export interface CreateDrawInput {
  phraseId: number;
  sessionName?: string;
}

export interface DrawOptions {
  excludeDrawn: boolean;
  teamId?: number;
  sessionName?: string;
  includeSeederPhrases?: boolean;
}

export interface DrawResult {
  draw: DrawWithPhrase;
  remainingCount: number;
  totalCount: number;
}
