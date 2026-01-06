import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  SUPPORTED_LANGUAGES,
  LANGUAGE_NAMES,
  LANGUAGE_FLAGS,
  type SupportedLanguage,
} from '../../i18n/index.ts';

export const LanguageSelector = (): React.JSX.Element => {
  const { i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentLanguage = i18n.language.split('-')[0] as SupportedLanguage;
  const currentFlag = LANGUAGE_FLAGS[currentLanguage] ?? LANGUAGE_FLAGS.en;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLanguageChange = (lang: SupportedLanguage) => {
    void i18n.changeLanguage(lang);
    setIsOpen(false);
  };

  return (
    <div ref={dropdownRef} className="relative">
      <motion.button
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label="Select language"
        className="p-2 rounded-lg text-stadium-300 hover:text-white hover:bg-stadium-800 transition-colors flex items-center gap-1"
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => {
          setIsOpen(!isOpen);
        }}
      >
        <span className="text-lg">{currentFlag}</span>
        <svg
          className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </motion.button>

      <AnimatePresence>
        {isOpen ? <motion.div
            animate={{ opacity: 1, y: 0 }}
            className="absolute right-0 mt-2 w-40 py-1 bg-stadium-800 border border-stadium-700 rounded-lg shadow-xl z-50"
            exit={{ opacity: 0, y: -10 }}
            initial={{ opacity: 0, y: -10 }}
            role="listbox"
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <button
                key={lang}
                aria-selected={lang === currentLanguage}
                className={`w-full px-4 py-2 text-left text-sm flex items-center gap-2 transition-colors ${
                  lang === currentLanguage
                    ? 'bg-pitch-500/20 text-pitch-300'
                    : 'text-stadium-200 hover:bg-stadium-700 hover:text-white'
                }`}
                role="option"
                type="button"
                onClick={() => {
                  handleLanguageChange(lang);
                }}
              >
                <span>{LANGUAGE_FLAGS[lang]}</span>
                <span>{LANGUAGE_NAMES[lang]}</span>
              </button>
            ))}
          </motion.div> : null}
      </AnimatePresence>
    </div>
  );
};
