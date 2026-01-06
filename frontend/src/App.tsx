import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import { Layout } from './components/Layout.tsx';
import { LoadingSpinner } from './components/ui/LoadingSpinner.tsx';
import { useLenis } from './hooks/useLenis.ts';

// Lazy load pages for better performance
const Home = lazy(async () => await import('./pages/Home.tsx'));
const Teams = lazy(async () => await import('./pages/Teams.tsx'));
const Phrases = lazy(async () => await import('./pages/Phrases.tsx'));
const AddPhrase = lazy(async () => await import('./pages/AddPhrase.tsx'));
const Draw = lazy(async () => await import('./pages/Draw.tsx'));
const History = lazy(async () => await import('./pages/History.tsx'));

export const App = (): React.JSX.Element => {
  useLenis();

  return (
    <BrowserRouter>
      <Layout>
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            <Route element={<Home />} path="/" />
            <Route element={<Teams />} path="/teams" />
            <Route element={<Phrases />} path="/phrases" />
            <Route element={<AddPhrase />} path="/add-phrase" />
            <Route element={<Draw />} path="/draw" />
            <Route element={<History />} path="/history" />
          </Routes>
        </Suspense>
      </Layout>
    </BrowserRouter>
  );
};
