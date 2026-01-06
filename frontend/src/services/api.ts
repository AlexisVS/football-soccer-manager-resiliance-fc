import type {
  Team,
  TeamFilters,
  CreateTeamInput,
  Phrase,
  PhraseWithTeam,
  PhraseFilters,
  CreatePhraseInput,
  DrawWithPhrase,
  DrawOptions,
  DrawResult,
} from '@resiliance-fc/shared';

const API_BASE = '/api';

interface ApiResponse<T> {
  data: T;
  count?: number;
}

interface PhraseCountResponse {
  total: number;
  notDrawn: number;
  drawn: number;
}

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error((error as { error?: string }).error ?? 'Request failed');
  }

  return await (response.json() as Promise<T>);
}

interface StatsResponse {
  teams: number;
  phrases: number;
  phrasesDrawn: number;
  draws: number;
}

export const api = {
  stats: {
    get: async (): Promise<{ data: StatsResponse }> => {
      return await fetchJson('/stats');
    },
  },

  teams: {
    getAll: async (filters?: TeamFilters): Promise<ApiResponse<Team[]>> => {
      const params = new URLSearchParams();
      if (filters?.search) {params.set('search', filters.search);}
      if (filters?.country) {params.set('country', filters.country);}
      if (filters?.league) {params.set('league', filters.league);}
      const query = params.toString();
      return await fetchJson(`/teams${query ? `?${query}` : ''}`);
    },

    getById: async (id: number): Promise<ApiResponse<Team>> => {
      return await fetchJson(`/teams/${id.toString()}`);
    },

    create: async (data: CreateTeamInput): Promise<ApiResponse<Team>> => {
      return await fetchJson('/teams', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },

    getCountries: async (): Promise<ApiResponse<string[]>> => {
      return await fetchJson('/teams/countries');
    },

    getLeagues: async (): Promise<ApiResponse<string[]>> => {
      return await fetchJson('/teams/leagues');
    },
  },

  phrases: {
    getAll: async (filters?: PhraseFilters): Promise<ApiResponse<PhraseWithTeam[]>> => {
      const params = new URLSearchParams();
      if (filters?.teamId !== undefined) {params.set('teamId', filters.teamId.toString());}
      if (filters?.isDrawn !== undefined) {params.set('isDrawn', filters.isDrawn.toString());}
      if (filters?.author) {params.set('author', filters.author);}
      const query = params.toString();
      return await fetchJson(`/phrases${query ? `?${query}` : ''}`);
    },

    getById: async (id: number): Promise<ApiResponse<PhraseWithTeam>> => {
      return await fetchJson(`/phrases/${id.toString()}`);
    },

    create: async (data: CreatePhraseInput): Promise<ApiResponse<Phrase>> => {
      return await fetchJson('/phrases', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },

    getCount: async (filters?: PhraseFilters): Promise<PhraseCountResponse> => {
      const params = new URLSearchParams();
      if (filters?.teamId !== undefined) {params.set('teamId', filters.teamId.toString());}
      const query = params.toString();
      return await fetchJson(`/phrases/count${query ? `?${query}` : ''}`);
    },

    reset: async (): Promise<{ message: string; count: number }> => {
      return await fetchJson('/phrases/reset', { method: 'POST' });
    },
  },

  draw: {
    execute: async (options: DrawOptions): Promise<ApiResponse<DrawResult>> => {
      return await fetchJson('/draw', {
        method: 'POST',
        body: JSON.stringify(options),
      });
    },

    getHistory: async (
      limit?: number,
      session?: string,
    ): Promise<ApiResponse<DrawWithPhrase[]>> => {
      const params = new URLSearchParams();
      if (limit !== undefined) {params.set('limit', limit.toString());}
      if (session) {params.set('session', session);}
      const query = params.toString();
      return await fetchJson(`/draw/history${query ? `?${query}` : ''}`);
    },

    getSessions: async (): Promise<ApiResponse<string[]>> => {
      return await fetchJson('/draw/sessions');
    },

    deleteSession: async (name: string): Promise<{ message: string; count: number }> => {
      return await fetchJson(`/draw/session/${encodeURIComponent(name)}`, {
        method: 'DELETE',
      });
    },
  },
};
