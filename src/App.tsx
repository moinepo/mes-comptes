import { useLiveQuery } from 'dexie-react-hooks';
import { MotionConfig } from 'motion/react';
import { useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ensureClassified } from './db/classifier';
import { db, SETTINGS } from './db/db';
import { AppProvider } from './ui/AppContext';
import { Fab, TabBar } from './ui/components/Layout';
import { ToastProvider } from './ui/components/Toast';
import { BackupScreen } from './ui/screens/Backup';
import { Bilan } from './ui/screens/Bilan';
import { CategoriesScreen } from './ui/screens/Categories';
import { Home } from './ui/screens/Home';
import { ImportScreen } from './ui/screens/Import';
import { AddRoute, ImportsHistory, InstallScreen } from './ui/screens/Misc';
import { More } from './ui/screens/More';
import { Onboarding, TutorialScreen } from './ui/screens/Onboarding';
import { Operations } from './ui/screens/Operations';
import { Previsions } from './ui/screens/Previsions';
import { ToVerify } from './ui/screens/ToVerify';
import { useTheme } from './ui/theme';

const NO_CHROME = ['/bienvenue', '/tuto', '/import', '/a-verifier'];

function Shell() {
  useTheme();
  const loc = useLocation();
  useEffect(() => {
    ensureClassified().catch(console.error);
  }, []);
  const state = useLiveQuery(async () => ({
    onboarded: !!(await db.settings.get(SETTINGS.onboarded))?.value,
    tutorialDone: !!(await db.settings.get(SETTINGS.tutorialDone))?.value,
    hasData: (await db.transactions.count()) > 0,
  }), []);
  if (!state) return null;
  const needsOnboarding = !state.onboarded && !state.hasData;
  if (needsOnboarding && loc.pathname !== '/bienvenue') return <Navigate to="/bienvenue" replace />;
  // déjà utilisateur de la V1 : on montre le tuto une fois
  if (!needsOnboarding && !state.tutorialDone && loc.pathname !== '/tuto' && loc.pathname !== '/bienvenue') return <Navigate to="/tuto" replace />;
  const chrome = !NO_CHROME.includes(loc.pathname);

  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/operations" element={<Operations />} />
        <Route path="/bilan" element={<Bilan />} />
        <Route path="/reglages" element={<More />} />
        <Route path="/previsions" element={<Previsions />} />
        <Route path="/import" element={<ImportScreen />} />
        <Route path="/a-verifier" element={<ToVerify />} />
        <Route path="/categories" element={<CategoriesScreen />} />
        <Route path="/sauvegarde" element={<BackupScreen />} />
        <Route path="/imports" element={<ImportsHistory />} />
        <Route path="/installer" element={<InstallScreen />} />
        <Route path="/add" element={<AddRoute />} />
        <Route path="/bienvenue" element={<Onboarding />} />
        <Route path="/tuto" element={<TutorialScreen />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {chrome && (
        <>
          <Fab />
          <TabBar />
        </>
      )}
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <HashRouter>
        <ToastProvider>
          <AppProvider>
            <Shell />
          </AppProvider>
        </ToastProvider>
      </HashRouter>
    </MotionConfig>
  );
}
