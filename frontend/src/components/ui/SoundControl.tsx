import { motion } from 'framer-motion';
import { useSound } from '../../hooks/useSound.ts';

export const SoundControl = (): React.JSX.Element => {
  const { enabled, toggleSound } = useSound();

  return (
    <motion.button
      aria-label={enabled ? 'Disable sound' : 'Enable sound'}
      className="p-2 rounded-lg text-stadium-300 hover:text-white hover:bg-stadium-800 transition-colors"
      type="button"
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      onClick={toggleSound}
    >
      {enabled ? (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          <path
            d="M15.536 8.464a5 5 0 010 7.072M18.364 5.636a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          <path
            d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </motion.button>
  );
};
