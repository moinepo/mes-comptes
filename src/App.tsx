import { useLiveQuery } from 'dexie-react-hooks';
import { AnimatePresence, MotionConfig } from 'motion/react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { db, SETTINGS } from './db/db';
import { AppProvider } from './ui/AppContext';
import { Fab, TabBar } from './ui/components/Layout';
import { ToastProvider } from './ui/components/Toast';
import { BackupScreen } from './ui/screens/Backup';
import { Budgets } from './ui/screens/Budgets';
import { CategoriesScreen } from './ui/screens/Categories';
import { Home } from './ui/screens/Home';
import { ImportScreen } from './ui/screens/Import';
import { AddRoute, ImportsHistory, InstallScreen } from './ui/screens/Misc';
import { More } from './ui/screens/More';
import { Onboarding } from './ui/screens/Onboarding';
import { Operations } from './ui/screens/Operations';
import { Stats } from './ui/screens/Stats';
import { ToClassify } from './ui/screens/ToClassify';
import { useTheme } from './ui/theme';

const NO_CHROME = ['/bienvenue', '/import', '/a-classer'];

function Shell() {
  useTheme();
  const loc = useLocation();
  const state = useLiveQuery(async () => ({
    onboarded: !!(await db.settings.get(SETTINGS.onboarded))?.value,
    hasData: (await db.transactions.count()) > 0,
  }), []);
  if (!state) return null;
  const needsOnboarding = !state.onboarded && !state.hasData;
  if (needsOnboarding && loc.pathname !== '/bienvenue') return <Navigate to="/bienvenue" replace />;
  const chrome = !NO_CHROME.includes(loc.pathname);

  return (
    <>
      <AnimatePresence mode="wait" initial={false}>
        <Routes location={loc} key={loc.pathname}>
          <Route path="/" element={<Home />} />
          <Route path="/operations" element={<Operations />} />
          <Route path="/budgets" element={<Budgets />} />
          <Route path="/stats" element={<Stats />} />
          <Route path="/plus" element={<More />} />
          <Route path="/import" element={<ImportScreen />} />
          <Route path="/a-classer" element={<ToClassify />} />
          <Route path="/categories" element={<CategoriesScreen />} />
          <Route path="/sauvegarde" element={<BackupScreen />} />
          <Route path="/imports" element={<ImportsHistory />} />
          <Route path="/installer" element={<InstallScreen />} />
          <Route path="/add" element={<AddRoute />} />
          <Route path="/bienvenue" element={<Onboarding />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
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
