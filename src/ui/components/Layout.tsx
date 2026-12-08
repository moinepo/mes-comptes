import { BarChart3, Home, List, MoreHorizontal, Plus, Wallet } from 'lucide-react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useApp } from '../AppContext';
import { useUncategorizedCount } from '../hooks/data';
import { tap } from '../haptics';

const TABS = [
  { to: '/', label: 'Accueil', icon: Home },
  { to: '/operations', label: 'Opérations', icon: List },
  { to: '/budgets', label: 'Budgets', icon: Wallet },
  { to: '/stats', label: 'Stats', icon: BarChart3 },
  { to: '/plus', label: 'Plus', icon: MoreHorizontal },
];

export function TabBar() {
  const toClassify = useUncategorizedCount();
  return (
    <nav className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/85 backdrop-blur-xl" aria-label="Navigation principale">
      <div className="mx-auto flex max-w-lg justify-around px-2 pt-1.5 pb-1">
        {TABS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={() => tap(5)}
            className={({ isActive }) => `relative flex min-h-[54px] w-16 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${isActive ? 'text-accent' : 'text-muted'}`}
          >
            {({ isActive }) => (
              <>
                {isActive && <motion.span layoutId="tab-pill" className="absolute top-0.5 h-8 w-14 rounded-full bg-accent-soft" transition={{ type: 'spring', damping: 30, stiffness: 420 }} />}
                <Icon size={23} strokeWidth={isActive ? 2.4 : 2} className="relative" />
                <span className="relative">{label}</span>
                {to === '/operations' && toClassify > 0 && <span className="absolute top-1 right-2.5 h-2.5 w-2.5 rounded-full bg-warn ring-2 ring-surface" aria-label={`${toClassify} à classer`} />}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

export function Fab() {
  const { openQuickAdd } = useApp();
  return (
    <motion.button
      whileTap={{ scale: 0.9 }}
      onClick={() => {
        tap();
        openQuickAdd();
      }}
      aria-label="Ajouter une dépense"
      className="fixed right-5 bottom-[calc(env(safe-area-inset-bottom)+82px)] z-40 grid h-[62px] w-[62px] place-items-center rounded-[21px] bg-accent text-on-accent shadow-lift"
    >
      <Plus size={30} strokeWidth={2.4} />
    </motion.button>
  );
}

/** Conteneur d'écran avec transition douce. */
export function Page({ children, className = '' }: { children: ReactNode; className?: string }) {
  const loc = useLocation();
  return (
    <motion.main
      key={loc.pathname}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className={`mx-auto max-w-lg px-5 pb-[calc(env(safe-area-inset-bottom)+170px)] ${className}`}
    >
      {children}
    </motion.main>
  );
}
