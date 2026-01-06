export interface ApiTeam {
  id: string;
  name: string;
  shortName?: string;
  country?: string;
  league?: string;
  logoUrl?: string;
}

export interface ApiLeague {
  id: string;
  name: string;
  country: string;
  logoUrl?: string;
}

export interface IFootballApiAdapter {
  readonly name: string;

  /**
   * Récupère la liste des équipes pour une ligue donnée
   */
  getTeams: (leagueId?: string) => Promise<ApiTeam[]>;

  /**
   * Récupère la liste des ligues disponibles
   */
  getLeagues: () => Promise<ApiLeague[]>;

  /**
   * Télécharge le logo d'une équipe et retourne le chemin local
   */
  downloadLogo: (url: string, teamId: string) => Promise<string>;

  /**
   * Vérifie si l'adapter est fonctionnel (API disponible, quota OK)
   */
  isAvailable: () => Promise<boolean>;
}
