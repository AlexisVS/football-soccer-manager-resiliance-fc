import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api.ts';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.tsx';
import { TeamLogo } from '../components/TeamLogo.tsx';

const AddPhrase = (): React.JSX.Element => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const [selectedTeamId, setSelectedTeamId] = useState<number | null>(null);
  const [content, setContent] = useState('');
  const [author, setAuthor] = useState('');
  const [success, setSuccess] = useState(false);

  const { data: teamsData, isLoading: teamsLoading } = useQuery({
    queryKey: ['teams'],
    queryFn: async () => await api.teams.getAll(),
  });

  const createPhraseMutation = useMutation({
    mutationFn: api.phrases.create,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['phrases'] });
      setContent('');
      setAuthor('');
      setSelectedTeamId(null);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
      }, 3000);
    },
  });

  const teams = teamsData?.data ?? [];
  const selectedTeam = teams.find((t) => t.id === selectedTeamId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedTeamId === null || content.trim() === '') {return;}

    createPhraseMutation.mutate({
      teamId: selectedTeamId,
      content: content.trim(),
      author: author.trim() || undefined,
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <header className="text-center">
        <h1 className="text-gradient-sport mb-4">{t('phrase.title')}</h1>
      </header>

      <form className="space-y-6" onSubmit={handleSubmit}>
        {/* Team Selection */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-stadium-300">
            {t('phrase.selectTeam')}
          </label>

          {teamsLoading ? (
            <LoadingSpinner />
          ) : (
            <div className="grid grid-cols-3 md:grid-cols-4 gap-2 max-h-64 overflow-y-auto p-2 card" data-lenis-prevent>
              {teams.map((team) => (
                <motion.button
                  key={team.id}
                  className={`p-3 rounded-lg text-center transition-all ${
                    selectedTeamId === team.id
                      ? 'bg-pitch-500/30 border-2 border-pitch-500'
                      : 'bg-stadium-800 border-2 border-transparent hover:border-stadium-600'
                  }`}
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setSelectedTeamId(team.id);
                  }}
                >
                  <div className="flex justify-center mb-1">
                    <TeamLogo
                      alt={team.name}
                      size="md"
                      src={team.logoLocalPath ?? team.logoUrl}
                    />
                  </div>
                  <span className="text-xs truncate block">{team.shortName ?? team.name}</span>
                </motion.button>
              ))}
            </div>
          )}

          {selectedTeam ? <motion.div
              animate={{ opacity: 1, y: 0 }}
              className="badge badge-pitch"
              initial={{ opacity: 0, y: -10 }}
            >
              {selectedTeam.name}
            </motion.div> : null}
        </div>

        {/* Phrase Content */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-stadium-300" htmlFor="content">
            {t('phrase.content')}
          </label>
          <textarea
            className="input min-h-[120px] resize-none"
            id="content"
            maxLength={1000}
            placeholder={t('phrase.contentPlaceholder')}
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
            }}
          />
          <p className="text-xs text-stadium-500 text-right">{content.length}/1000</p>
        </div>

        {/* Author */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-stadium-300" htmlFor="author">
            {t('phrase.author')}
          </label>
          <input
            className="input"
            id="author"
            maxLength={100}
            placeholder={t('phrase.authorPlaceholder')}
            type="text"
            value={author}
            onChange={(e) => {
              setAuthor(e.target.value);
            }}
          />
        </div>

        {/* Submit Button */}
        <motion.button
          className="btn btn-primary w-full"
          disabled={
            selectedTeamId === null ||
            content.trim() === '' ||
            createPhraseMutation.isPending
          }
          type="submit"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {createPhraseMutation.isPending ? t('common.loading') : t('phrase.submit')}
        </motion.button>

        {/* Success Message */}
        {success ? <motion.div
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-lg bg-pitch-500/20 text-pitch-300 text-center"
            initial={{ opacity: 0, y: 10 }}
          >
            {t('phrase.success')}
          </motion.div> : null}

        {/* Error Message */}
        {createPhraseMutation.isError ? <motion.div
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-lg bg-energy-500/20 text-energy-300 text-center"
            initial={{ opacity: 0, y: 10 }}
          >
            {t('phrase.error')}
          </motion.div> : null}
      </form>
    </div>
  );
};

export default AddPhrase;
