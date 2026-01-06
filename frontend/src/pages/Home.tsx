import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api.ts';
import { TeamLogo } from '../components/TeamLogo.tsx';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.tsx';

const Home = (): React.JSX.Element => {
  const { t } = useTranslation();

  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ['stats'],
    queryFn: async () => await api.stats.get(),
  });

  const { data: recentDrawsData, isLoading: drawsLoading } = useQuery({
    queryKey: ['recentDraws'],
    queryFn: async () => await api.draw.getHistory(5),
  });

  const stats = statsData?.data;
  const recentDraws = recentDrawsData?.data ?? [];

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="text-center py-12">
        <motion.h1
          animate={{ opacity: 1, y: 0 }}
          className="text-gradient-sport mb-4"
          initial={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5 }}
        >
          {t('home.title')}
        </motion.h1>
        <motion.p
          animate={{ opacity: 1 }}
          className="text-xl text-stadium-300 max-w-2xl mx-auto"
          initial={{ opacity: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          {t('home.subtitle')}
        </motion.p>
      </section>

      {/* Quick Actions */}
      <section>
        <h2 className="text-center mb-8">{t('home.quickActions.title')}</h2>
        <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Link
              className="card p-8 flex flex-col items-center text-center gap-4 stadium-glow block"
              to="/add-phrase"
            >
              <div className="w-16 h-16 rounded-full bg-pitch-500/20 flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-pitch-400"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M12 4v16m8-8H4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <h3 className="text-pitch-300">{t('home.quickActions.addPhrase')}</h3>
            </Link>
          </motion.div>

          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Link
              className="card p-8 flex flex-col items-center text-center gap-4 stadium-glow block"
              to="/draw"
            >
              <div className="w-16 h-16 rounded-full bg-gold-500/20 flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-gold-400"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <h3 className="text-gold-300">{t('home.quickActions.startDraw')}</h3>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section>
        <div className="grid grid-cols-3 gap-4 max-w-3xl mx-auto">
          {statsLoading ? (
            <div className="col-span-3 text-center py-8">
              <LoadingSpinner />
            </div>
          ) : (
            [
              { key: 'teams', value: stats?.teams ?? 0, color: 'pitch' },
              { key: 'phrases', value: stats?.phrases ?? 0, color: 'gold' },
              { key: 'draws', value: stats?.draws ?? 0, color: 'energy' },
            ].map(({ key, value, color }) => (
              <motion.div
                key={key}
                className="card p-6 text-center"
                initial={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                viewport={{ once: true }}
                whileInView={{ opacity: 1, scale: 1 }}
              >
                <div
                  className={`text-4xl font-bold mb-2 ${
                    color === 'pitch'
                      ? 'text-pitch-400'
                      : color === 'gold'
                        ? 'text-gold-400'
                        : 'text-energy-400'
                  }`}
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {value}
                </div>
                <div className="text-sm text-stadium-400 uppercase tracking-wider">
                  {t(`home.stats.${key}`)}
                </div>
              </motion.div>
            ))
          )}
        </div>
      </section>

      {/* Recent Draws */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2>{t('home.recentDraws.title')}</h2>
          <Link className="text-pitch-400 hover:text-pitch-300 text-sm" to="/history">
            {t('home.recentDraws.viewAll')} →
          </Link>
        </div>
        {drawsLoading ? (
          <div className="card p-8 text-center">
            <LoadingSpinner />
          </div>
        ) : recentDraws.length === 0 ? (
          <div className="card p-8 text-center text-stadium-500">
            <p>{t('home.recentDraws.empty')}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentDraws.map((draw, index) => (
              <motion.div
                key={draw.id}
                animate={{ opacity: 1, x: 0 }}
                className="card p-4"
                initial={{ opacity: 0, x: -20 }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="flex items-center gap-4">
                  <TeamLogo
                    alt={draw.phrase.team.name}
                    size="md"
                    src={draw.phrase.team.logoLocalPath ?? draw.phrase.team.logoUrl}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-pitch-300">
                        {draw.phrase.team.shortName ?? draw.phrase.team.name}
                      </span>
                      {draw.sessionName ? <span className="badge text-xs">{draw.sessionName}</span> : null}
                    </div>
                    <p className="text-stadium-300 text-sm truncate">
                      &ldquo;{draw.phrase.content}&rdquo;
                    </p>
                  </div>
                  <div className="text-xs text-stadium-500 flex-shrink-0">
                    {new Date(draw.drawnAt).toLocaleDateString()}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
