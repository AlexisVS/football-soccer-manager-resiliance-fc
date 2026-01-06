import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api.ts';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.tsx';
import { TeamLogo } from '../components/TeamLogo.tsx';

const SEEDER_AUTHOR = 'Resiliance FC Bot';

const Phrases = (): React.JSX.Element => {
  const { t } = useTranslation();
  const [selectedTeamId, setSelectedTeamId] = useState<string>('');
  const [showDrawnOnly, setShowDrawnOnly] = useState<string>('');
  const [searchAuthor, setSearchAuthor] = useState('');
  const [hideSeederPhrases, setHideSeederPhrases] = useState(false);

  const { data: teamsData } = useQuery({
    queryKey: ['teams'],
    queryFn: async () => await api.teams.getAll(),
  });

  const { data: phrasesData, isLoading } = useQuery({
    queryKey: ['phrases', selectedTeamId, showDrawnOnly],
    queryFn: async () =>
      await api.phrases.getAll({
        teamId: selectedTeamId ? Number(selectedTeamId) : undefined,
        isDrawn: showDrawnOnly === '' ? undefined : showDrawnOnly === 'true',
      }),
  });

  const teams = teamsData?.data ?? [];
  const allPhrases = phrasesData?.data ?? [];

  // Filter by author and seeder on client side
  const phrases = allPhrases.filter((p) => {
    // Filter out seeder phrases if checkbox is checked
    if (hideSeederPhrases && p.author === SEEDER_AUTHOR) {
      return false;
    }
    // Filter by author search
    if (searchAuthor) {
      return p.author?.toLowerCase().includes(searchAuthor.toLowerCase()) ?? false;
    }
    return true;
  });

  const seederCount = allPhrases.filter((p) => p.author === SEEDER_AUTHOR).length;
  const userCount = allPhrases.length - seederCount;

  return (
    <div className="space-y-8">
      <header className="text-center">
        <h1 className="text-gradient-sport mb-4">{t('phrases.title')}</h1>
        <p className="text-stadium-400">{t('phrases.subtitle')}</p>
      </header>

      {/* Filters */}
      <div className="card p-4 space-y-4">
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm text-stadium-400 mb-1">
              {t('phrases.filters.team')}
            </label>
            <select
              className="input"
              value={selectedTeamId}
              onChange={(e) => { setSelectedTeamId(e.target.value); }}
            >
              <option value="">{t('teams.filters.all')}</option>
              {teams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-stadium-400 mb-1">
              {t('phrases.filters.status')}
            </label>
            <select
              className="input"
              value={showDrawnOnly}
              onChange={(e) => { setShowDrawnOnly(e.target.value); }}
            >
              <option value="">{t('phrases.filters.all')}</option>
              <option value="false">{t('phrases.filters.notDrawn')}</option>
              <option value="true">{t('phrases.filters.drawn')}</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-stadium-400 mb-1">
              {t('phrases.filters.author')}
            </label>
            <input
              className="input"
              placeholder={t('phrases.filters.searchAuthor')}
              type="text"
              value={searchAuthor}
              onChange={(e) => { setSearchAuthor(e.target.value); }}
            />
          </div>
        </div>

        {/* Hide seeder phrases toggle */}
        <div className="flex items-center justify-between pt-2 border-t border-stadium-700">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              checked={hideSeederPhrases}
              className="w-5 h-5 rounded bg-stadium-700 border-stadium-600 text-pitch-500 focus:ring-pitch-500"
              type="checkbox"
              onChange={(e) => { setHideSeederPhrases(e.target.checked); }}
            />
            <span className="text-sm text-stadium-300">
              {t('phrases.filters.hideSeeder')}
            </span>
          </label>
          <div className="flex gap-4 text-xs text-stadium-500">
            <span>{t('phrases.stats.user')}: <span className="text-pitch-400 font-bold">{userCount}</span></span>
            <span>{t('phrases.stats.seeder')}: <span className="text-gold-400 font-bold">{seederCount}</span></span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="flex justify-center gap-8">
        <div className="text-center">
          <div
            className="text-2xl font-bold text-pitch-400"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {phrases.length}
          </div>
          <div className="text-xs text-stadium-500 uppercase">
            {t('phrases.stats.showing')}
          </div>
        </div>
        <div className="text-center">
          <div
            className="text-2xl font-bold text-stadium-300"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {allPhrases.length}
          </div>
          <div className="text-xs text-stadium-500 uppercase">
            {t('phrases.stats.total')}
          </div>
        </div>
      </div>

      {/* Phrases List */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner />
        </div>
      ) : phrases.length === 0 ? (
        <div className="card p-8 text-center text-stadium-500">
          <p>{t('phrases.empty')}</p>
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {phrases.map((phrase, index) => (
              <motion.div
                key={phrase.id}
                animate={{ opacity: 1, y: 0 }}
                className="card p-4"
                exit={{ opacity: 0, y: -10 }}
                initial={{ opacity: 0, y: 20 }}
                transition={{ delay: index * 0.03 }}
              >
                <div className="flex items-start gap-4">
                  {/* Team Logo */}
                  <TeamLogo
                    alt={phrase.team.name}
                    size="md"
                    src={phrase.team.logoLocalPath ?? phrase.team.logoUrl}
                  />

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <span className="font-semibold text-pitch-300">
                        {phrase.team.shortName ?? phrase.team.name}
                      </span>
                      {phrase.author === SEEDER_AUTHOR && (
                        <span className="px-2 py-0.5 rounded text-xs bg-stadium-700 text-stadium-400">
                          {t('phrases.badge.seeder')}
                        </span>
                      )}
                      {phrase.isDrawn ? (
                        <span className="badge badge-gold text-xs">
                          {t('phrases.badge.drawn')}
                        </span>
                      ) : (
                        <span className="badge badge-pitch text-xs">
                          {t('phrases.badge.available')}
                        </span>
                      )}
                    </div>
                    <p className="text-stadium-200 mb-2">
                      &ldquo;{phrase.content}&rdquo;
                    </p>
                    <div className="flex items-center gap-4 text-xs text-stadium-500">
                      {phrase.author ? <span>
                          {t('phrases.by')} <span className="text-gold-400">{phrase.author}</span>
                        </span> : null}
                      <span>
                        {new Date(phrase.createdAt).toLocaleDateString()}
                      </span>
                      {phrase.drawnAt ? <span className="text-gold-500">
                          {t('phrases.drawnOn')} {new Date(phrase.drawnAt).toLocaleDateString()}
                        </span> : null}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

export default Phrases;
