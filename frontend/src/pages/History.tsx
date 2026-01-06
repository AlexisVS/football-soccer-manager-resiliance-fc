import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api.ts';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.tsx';
import { TeamLogo } from '../components/TeamLogo.tsx';

const History = (): React.JSX.Element => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [selectedSession, setSelectedSession] = useState<string>('');

  const { data: sessionsData } = useQuery({
    queryKey: ['sessions'],
    queryFn: api.draw.getSessions,
  });

  const { data: historyData, isLoading } = useQuery({
    queryKey: ['drawHistory', selectedSession],
    queryFn: async () => await api.draw.getHistory(50, selectedSession || undefined),
  });

  const deleteSessionMutation = useMutation({
    mutationFn: api.draw.deleteSession,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['drawHistory'] });
      void queryClient.invalidateQueries({ queryKey: ['sessions'] });
      setSelectedSession('');
    },
  });

  const sessions = sessionsData?.data ?? [];
  const history = historyData?.data ?? [];

  const handleDeleteSession = (sessionName: string) => {
    if (window.confirm(`${t('history.deleteSession')} "${sessionName}"?`)) {
      deleteSessionMutation.mutate(sessionName);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header className="text-center">
        <h1 className="text-gradient-sport mb-4">{t('history.title')}</h1>
      </header>

      {/* Session Filter */}
      {sessions.length > 0 && (
        <div className="card p-4">
          <div className="flex items-center gap-4 flex-wrap">
            <label className="text-sm text-stadium-400">{t('history.session')}:</label>
            <div className="flex gap-2 flex-wrap">
              <button
                className={`px-3 py-1 rounded-lg text-sm transition-all ${
                  selectedSession === ''
                    ? 'bg-pitch-500/20 text-pitch-300 border border-pitch-500/30'
                    : 'bg-stadium-800 text-stadium-300 hover:bg-stadium-700'
                }`}
                type="button"
                onClick={() => {
                  setSelectedSession('');
                }}
              >
                {t('history.allSessions')}
              </button>
              {sessions.map((session) => (
                <div key={session} className="flex items-center gap-1">
                  <button
                    className={`px-3 py-1 rounded-lg text-sm transition-all ${
                      selectedSession === session
                        ? 'bg-pitch-500/20 text-pitch-300 border border-pitch-500/30'
                        : 'bg-stadium-800 text-stadium-300 hover:bg-stadium-700'
                    }`}
                    type="button"
                    onClick={() => {
                      setSelectedSession(session);
                    }}
                  >
                    {session}
                  </button>
                  <button
                    aria-label={`Delete session ${session}`}
                    className="p-1 text-energy-500 hover:text-energy-400 rounded"
                    type="button"
                    onClick={() => {
                      handleDeleteSession(session);
                    }}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* History List */}
      {isLoading ? (
        <LoadingSpinner />
      ) : history.length === 0 ? (
        <div className="card p-8 text-center text-stadium-500">
          <p>{t('history.empty')}</p>
        </div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence>
            {history.map((draw, index) => (
              <motion.div
                key={draw.id}
                animate={{ opacity: 1, x: 0 }}
                className="card p-4"
                exit={{ opacity: 0, x: -20 }}
                initial={{ opacity: 0, x: 20 }}
                transition={{ delay: index * 0.05 }}
              >
                <div className="flex items-center gap-4">
                  {/* Team Logo */}
                  <TeamLogo
                    alt={draw.phrase.team.name}
                    size="md"
                    src={draw.phrase.team.logoLocalPath ?? draw.phrase.team.logoUrl}
                  />

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-pitch-300">{draw.phrase.team.name}</span>
                      {draw.sessionName ? <span className="badge text-xs">{draw.sessionName}</span> : null}
                    </div>
                    <p className="text-stadium-200 truncate">&ldquo;{draw.phrase.content}&rdquo;</p>
                    <div className="flex items-center gap-4 mt-1 text-xs text-stadium-500">
                      {draw.phrase.author ? <span>{draw.phrase.author}</span> : null}
                      <span>{new Date(draw.drawnAt).toLocaleDateString()}</span>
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

export default History;
