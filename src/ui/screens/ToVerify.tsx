import { CheckCheck, PartyPopper } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { relativeDay } from '../../core/dates';
import { confirmGuesses } from '../../db/classifier';
import { db } from '../../db/db';
import { useApp } from '../AppContext';
import { Page } from '../components/Layout';
import { useToast } from '../components/Toast';
import { Amount, Button, Card, EmptyState, ScreenHeader } from '../components/ui';
import { useCatMap, useTransactions } from '../hooks/data';
import { CategoryIcon } from '../icons';
import { tap } from '../haptics';

/**
 * Facultatif : les opérations que l'appli a classées « au mieux ».
 * « Tout est bon » les valide d'un coup ; une touche pour en corriger une.
 */
export function ToVerify() {
  const txs = useTransactions();
  const cats = useCatMap();
  const { categorize } = useApp();
  const toast = useToast();
  const nav = useNavigate();
  const guesses = useMemo(() => (txs ?? []).filter((t) => t.categorySource === 'auto'), [txs]);

  if (!txs) return null;

  return (
    <Page>
      <ScreenHeader back title="À vérifier" subtitle={guesses.length ? 'L’appli les a classées au mieux. Touche une ligne pour corriger.' : undefined} />
      {guesses.length === 0 ? (
        <EmptyState icon={<PartyPopper size={36} />} title="Rien à vérifier 🎉" text="Toutes tes opérations sont classées. Tes corrections sont retenues pour les prochaines fois.">
          <Button onClick={() => nav('/')}>Retour à l’accueil</Button>
        </EmptyState>
      ) : (
        <>
          <Button
            className="mb-4 w-full"
            onClick={async () => {
              const ids = guesses.map((t) => t.id);
              tap(15);
              await confirmGuesses(ids);
              toast(`${ids.length} classement${ids.length > 1 ? 's' : ''} validé${ids.length > 1 ? 's' : ''}`, {
                label: 'Annuler',
                onClick: () => db.transactions.where('id').anyOf(ids).modify({ categorySource: 'auto' }),
              });
            }}
          >
            <CheckCheck size={20} /> Tout est bon ({guesses.length})
          </Button>
          <Card className="overflow-hidden">
            <AnimatePresence initial={false}>
              {guesses.map((t) => {
                const c = t.categoryId ? cats.get(t.categoryId) : null;
                return (
                  <motion.button
                    layout
                    key={t.id}
                    exit={{ opacity: 0, height: 0 }}
                    onClick={() => categorize(t)}
                    className="flex min-h-[64px] w-full items-center gap-3 border-b border-line px-4 py-3 text-left last:border-0 active:bg-surface-2"
                  >
                    {c && <CategoryIcon category={c} size={38} />}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-semibold">{t.label}</span>
                      <span className="block truncate text-[13px] text-muted">
                        {relativeDay(t.date)} · classé en <b className="text-text">{c?.name ?? '?'}</b>
                      </span>
                    </span>
                    <Amount cents={t.amount} className="text-[15px]" />
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </Card>
        </>
      )}
    </Page>
  );
}
