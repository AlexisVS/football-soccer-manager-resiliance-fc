import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import confetti from 'canvas-confetti';
import { api } from '../services/api.ts';
import { useSound } from '../hooks/useSound.ts';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.tsx';
import { TeamLogo } from '../components/TeamLogo.tsx';
import type { DrawResult, DrawWithPhrase } from '@resiliance-fc/shared';

const Draw = (): React.JSX.Element => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { playSound } = useSound();

  const [excludeDrawn, setExcludeDrawn] = useState(true);
  const [includeSeederPhrases, setIncludeSeederPhrases] = useState(true);
  const [selectedTeamId, setSelectedTeamId] = useState<number | undefined>();
  const [sessionName, setSessionName] = useState('');
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState<DrawWithPhrase | null>(null);
  const [stats, setStats] = useState<{ remaining: number; total: number } | null>(null);

  const { data: teamsData } = useQuery({
    queryKey: ['teams'],
    queryFn: async () => await api.teams.getAll(),
  });

  const { data: phraseCountData } = useQuery({
    queryKey: ['phraseCount', selectedTeamId],
    queryFn: async () => await api.phrases.getCount({ teamId: selectedTeamId }),
  });

  const teams = teamsData?.data ?? [];
  const phraseCount = phraseCountData ?? { total: 0, notDrawn: 0, drawn: 0 };

  const drawMutation = useMutation({
    mutationFn: api.draw.execute,
    onSuccess: (data: { data: DrawResult }) => {
      const drawResult = data.data;
      setStats({
        remaining: drawResult.remainingCount,
        total: drawResult.totalCount,
      });

      // Simulate spinning animation
      setTimeout(() => {
        setIsSpinning(false);
        setResult(drawResult.draw);
        playSound('success');

        // Trigger confetti!
        void confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#22c55e', '#eab308', '#ef4444'],
        });

        void queryClient.invalidateQueries({ queryKey: ['phraseCount'] });
        void queryClient.invalidateQueries({ queryKey: ['drawHistory'] });
      }, 3000);
    },
    onError: () => {
      setIsSpinning(false);
    },
  });

  const resetMutation = useMutation({
    mutationFn: api.phrases.reset,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['phraseCount'] });
      setResult(null);
      setStats(null);
    },
  });

  const handleDraw = useCallback(() => {
    setIsSpinning(true);
    setResult(null);
    playSound('spin');
    playSound('whistle');

    drawMutation.mutate({
      excludeDrawn,
      teamId: selectedTeamId,
      sessionName: sessionName.trim() || undefined,
      includeSeederPhrases,
    });
  }, [drawMutation, excludeDrawn, selectedTeamId, sessionName, playSound, includeSeederPhrases]);

  const handleReset = useCallback(() => {
    if (window.confirm(t('draw.reset.confirm'))) {
      resetMutation.mutate();
    }
  }, [resetMutation, t]);

  const availablePhrases = excludeDrawn ? phraseCount.notDrawn : phraseCount.total;

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <header className="text-center">
        <h1 className="text-gradient-sport mb-4">{t('draw.title')}</h1>
        <p className="text-stadium-400">{t('draw.subtitle')}</p>
      </header>

      {/* Options */}
      <div className="card p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              checked={excludeDrawn}
              className="w-5 h-5 rounded bg-stadium-700 border-stadium-600 text-pitch-500 focus:ring-pitch-500"
              type="checkbox"
              onChange={(e) => {
                setExcludeDrawn(e.target.checked);
              }}
            />
            <span className="text-sm text-stadium-300">{t('draw.options.excludeDrawn')}</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              checked={includeSeederPhrases}
              className="w-5 h-5 rounded bg-stadium-700 border-stadium-600 text-pitch-500 focus:ring-pitch-500"
              type="checkbox"
              onChange={(e) => {
                setIncludeSeederPhrases(e.target.checked);
              }}
            />
            <span className="text-sm text-stadium-300">{t('draw.options.includeSeeder')}</span>
          </label>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-stadium-400 mb-1">
              {t('draw.options.filterByTeam')}
            </label>
            <select
              className="input"
              value={selectedTeamId ?? ''}
              onChange={(e) => {
                setSelectedTeamId(e.target.value ? Number(e.target.value) : undefined);
              }}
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
              {t('draw.options.sessionName')}
            </label>
            <input
              className="input"
              placeholder="Session..."
              type="text"
              value={sessionName}
              onChange={(e) => {
                setSessionName(e.target.value);
              }}
            />
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center justify-center gap-8 pt-4 border-t border-stadium-700">
          <div className="text-center">
            <div className="text-2xl font-bold text-pitch-400" style={{ fontFamily: 'var(--font-display)' }}>
              {stats?.remaining ?? (excludeDrawn ? phraseCount.notDrawn : phraseCount.total)}
            </div>
            <div className="text-xs text-stadium-500 uppercase">{t('draw.stats.remaining')}</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-stadium-300" style={{ fontFamily: 'var(--font-display)' }}>
              {stats?.total ?? phraseCount.total}
            </div>
            <div className="text-xs text-stadium-500 uppercase">{t('draw.stats.total')}</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gold-400" style={{ fontFamily: 'var(--font-display)' }}>
              {phraseCount.drawn}
            </div>
            <div className="text-xs text-stadium-500 uppercase">{t('draw.stats.drawn')}</div>
          </div>
        </div>
      </div>

      {/* Draw Button / Result */}
      <div className="text-center space-y-6">
        <AnimatePresence mode="wait">
          {isSpinning ? (
            <motion.div
              key="spinning"
              animate={{ opacity: 1, scale: 1 }}
              className="py-16"
              exit={{ opacity: 0, scale: 0.8 }}
              initial={{ opacity: 0, scale: 0.8 }}
            >
              <motion.div
                animate={{ rotate: 360 }}
                className="w-32 h-32 mx-auto rounded-full border-8 border-pitch-500 border-t-transparent"
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              />
              <p className="mt-6 text-xl text-stadium-300">{t('draw.button.spinning')}</p>
            </motion.div>
          ) : result !== null ? (
            <motion.div
              key="result"
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6"
              exit={{ opacity: 0, scale: 0.8 }}
              initial={{ opacity: 0, scale: 0.8 }}
            >
              <h2 className="text-gold-400">{t('draw.result.title')}</h2>

              <motion.div
                animate={{ y: 0 }}
                className="card p-8 space-y-4 bounce-in"
                initial={{ y: 50 }}
              >
                {/* Team */}
                <div className="flex items-center justify-center gap-4">
                  <TeamLogo
                    alt={result.phrase.team.name}
                    size="xl"
                    src={result.phrase.team.logoLocalPath ?? result.phrase.team.logoUrl}
                  />
                  <div>
                    <p className="text-xs text-stadium-500 uppercase">{t('draw.result.team')}</p>
                    <p className="text-xl font-bold text-pitch-300">{result.phrase.team.name}</p>
                  </div>
                </div>

                {/* Phrase */}
                <div className="py-4 border-y border-stadium-700">
                  <p className="text-xs text-stadium-500 uppercase mb-2">{t('draw.result.phrase')}</p>
                  <p className="text-2xl text-white font-medium">&ldquo;{result.phrase.content}&rdquo;</p>
                </div>

                {/* Author */}
                {result.phrase.author ? <p className="text-stadium-400">
                    {t('draw.result.author')} <span className="text-gold-400">{result.phrase.author}</span>
                  </p> : null}
              </motion.div>

              <motion.button
                className="btn btn-secondary"
                type="button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleDraw}
              >
                {t('draw.button.again')}
              </motion.button>
            </motion.div>
          ) : availablePhrases === 0 ? (
            <motion.div
              key="empty"
              animate={{ opacity: 1 }}
              className="card p-8 text-center"
              exit={{ opacity: 0 }}
              initial={{ opacity: 0 }}
            >
              <h3 className="text-energy-400 mb-2">{t('draw.noMorePhrases.title')}</h3>
              <p className="text-stadium-400 mb-4">{t('draw.noMorePhrases.message')}</p>
              <button
                className="btn btn-danger"
                type="button"
                onClick={handleReset}
              >
                {t('draw.noMorePhrases.reset')}
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="button"
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              initial={{ opacity: 0, scale: 0.8 }}
            >
              <motion.button
                className="btn btn-primary text-2xl px-12 py-6 pulse-draw"
                disabled={drawMutation.isPending}
                type="button"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleDraw}
              >
                {t('draw.button.start')}
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Reset Button */}
      {phraseCount.drawn > 0 && !isSpinning && (
        <div className="text-center">
          <button
            className="btn btn-ghost text-sm"
            disabled={resetMutation.isPending}
            type="button"
            onClick={handleReset}
          >
            {resetMutation.isPending ? (
              <LoadingSpinner />
            ) : (
              t('draw.reset.button')
            )}
          </button>
        </div>
      )}
    </div>
  );
};

export default Draw;
