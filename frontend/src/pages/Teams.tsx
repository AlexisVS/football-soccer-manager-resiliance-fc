import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.tsx';
import { TeamLogo } from '../components/TeamLogo.tsx';
import { api } from '../services/api.ts';

const Teams = (): React.JSX.Element => {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<string>('');
  const [selectedLeague, setSelectedLeague] = useState<string>('');

  const { data: teamsData, isLoading } = useQuery({
    queryKey: ['teams', search, selectedCountry, selectedLeague],
    queryFn: async () =>
      await api.teams.getAll({
        search: search || undefined,
        country: selectedCountry || undefined,
        league: selectedLeague || undefined,
      }),
  });

  const { data: countriesData } = useQuery({
    queryKey: ['countries'],
    queryFn: api.teams.getCountries,
  });

  const { data: leaguesData } = useQuery({
    queryKey: ['leagues'],
    queryFn: api.teams.getLeagues,
  });

  const teams = teamsData?.data ?? [];
  const countries = countriesData?.data ?? [];
  const leagues = leaguesData?.data ?? [];

  return (
    <div className="space-y-8">
      <header className="text-center">
        <h1 className="text-gradient-sport mb-4">{t('teams.title')}</h1>
      </header>

      {/* Filters */}
      <div className="card p-4">
        <div className="grid md:grid-cols-3 gap-4">
          <input
            className="input"
            placeholder={t('teams.search')}
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
            }}
          />

          <select
            className="input"
            value={selectedCountry}
            onChange={(e) => {
              setSelectedCountry(e.target.value);
            }}
          >
            <option value="">{t('teams.filters.country')}</option>
            {countries.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>

          <select
            className="input"
            value={selectedLeague}
            onChange={(e) => {
              setSelectedLeague(e.target.value);
            }}
          >
            <option value="">{t('teams.filters.league')}</option>
            {leagues.map((league) => (
              <option key={league} value={league}>
                {league}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Teams Grid */}
      {isLoading ? (
        <LoadingSpinner />
      ) : teams.length === 0 ? (
        <div className="card p-8 text-center text-stadium-500">
          <p>{t('teams.empty')}</p>
        </div>
      ) : (
        <>
          <p className="text-stadium-400 text-sm">
            {t('teams.count', { count: teams.length })}
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {teams.map((team, index) => (
              <motion.div
                key={team.id}
                animate={{ opacity: 1, y: 0 }}
                className="card p-4 text-center stadium-glow cursor-pointer"
                initial={{ opacity: 0, y: 20 }}
                transition={{ delay: index * 0.05 }}
              >
                <div className="flex justify-center mb-3">
                  <TeamLogo
                    alt={team.name}
                    size="lg"
                    src={team.logoLocalPath ?? team.logoUrl}
                  />
                </div>
                <h4 className="text-sm font-semibold truncate">{team.name}</h4>
                {team.league ? <p className="text-xs text-stadium-500 truncate">{team.league}</p> : null}
              </motion.div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default Teams;
