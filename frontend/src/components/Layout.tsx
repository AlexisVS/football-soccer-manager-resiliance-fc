import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { SoundControl } from './ui/SoundControl.tsx';
import { LanguageSelector } from './ui/LanguageSelector.tsx';

interface LayoutProps {
  readonly children: ReactNode;
}

const navLinks = [
  { path: '/', labelKey: 'nav.home' },
  { path: '/teams', labelKey: 'nav.teams' },
  { path: '/phrases', labelKey: 'nav.phrases' },
  { path: '/add-phrase', labelKey: 'nav.addPhrase' },
  { path: '/draw', labelKey: 'nav.draw' },
  { path: '/history', labelKey: 'nav.history' },
] as const;

export const Layout = ({ children }: LayoutProps): React.JSX.Element => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen flex flex-col field-pattern">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-stadium-950/90 backdrop-blur-md border-b border-stadium-800">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <NavLink className="flex items-center gap-2" to="/">
              <motion.div
                className="text-2xl font-bold text-gradient-sport"
                style={{ fontFamily: 'var(--font-display)' }}
                whileHover={{ scale: 1.05 }}
              >
                {t('app.name')}
              </motion.div>
            </NavLink>

            {/* Navigation - Desktop */}
            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map(({ path, labelKey }) => (
                <NavLink
                  key={path}
                  className={({ isActive }) =>
                    `px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-pitch-500/20 text-pitch-300 border border-pitch-500/30'
                        : 'text-stadium-300 hover:text-white hover:bg-stadium-800'
                    }`
                  }
                  to={path}
                >
                  {t(labelKey)}
                </NavLink>
              ))}
            </nav>

            {/* Controls */}
            <div className="flex items-center gap-2">
              <SoundControl />
              <LanguageSelector />
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <nav className="md:hidden border-t border-stadium-800 px-4 py-2 overflow-x-auto" data-lenis-prevent>
          <div className="flex gap-2 min-w-max">
            {navLinks.map(({ path, labelKey }) => (
              <NavLink
                key={path}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all duration-200 ${
                    isActive
                      ? 'bg-pitch-500/20 text-pitch-300 border border-pitch-500/30'
                      : 'text-stadium-300 hover:text-white hover:bg-stadium-800'
                  }`
                }
                to={path}
              >
                {t(labelKey)}
              </NavLink>
            ))}
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8">
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          initial={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.3 }}
        >
          {children}
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="border-t border-stadium-800 py-6 bg-stadium-950/50">
        <div className="container mx-auto px-4 text-center text-stadium-500 text-sm">
          <p>
            {t('app.name')} &copy; {new Date().getFullYear()} - {t('app.tagline')}
          </p>
        </div>
      </footer>
    </div>
  );
};
