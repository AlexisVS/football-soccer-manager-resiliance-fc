export interface Team {
  id: number;
  name: string;
  shortName: string | null;
  country: string | null;
  league: string | null;
  logoUrl: string | null;
  logoLocalPath: string | null;
  apiId: string | null;
  apiSource: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateTeamInput {
  name: string;
  shortName?: string;
  country?: string;
  league?: string;
  logoUrl?: string;
  logoLocalPath?: string;
  apiId?: string;
  apiSource?: string;
}

export interface UpdateTeamInput {
  name?: string;
  shortName?: string;
  country?: string;
  league?: string;
  logoUrl?: string;
  logoLocalPath?: string;
}

export interface TeamFilters {
  country?: string;
  league?: string;
  search?: string;
}
