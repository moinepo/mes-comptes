import { PartyPopper, SkipForward } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatDay } from '../../core/dates';
import type { Category } from '../../core/types';
import { learnRule, setCategory } from '../../db/actions';
import { CategoryGrid } from '../components/CategoryGrid';
import { Page } from '../components/Layout';
import { useToast } from '../components/Toast';
import { Amount, Button, Card, EmptyState, ScreenHeader } from '../components/ui';
import { useCategoriesByUsage, useTransactions } from '../hooks/data';
import { tap } from '../haptics';

/** Classement express des opérations non reconnues : une touche par opération. */
export function ToClassify() {
  const txs = useTransactions();
  const [skipped, setSkipped] = useState<Set<string>>(new Set());
  const [remember, setRemember] = useState(true);
  const toast = useToast();
  const nav = useNavigate();
  const queue = useMemo(() => (txs ?? []).filter((t) => !t.categoryId && !skipped.has(t.id)), [txs, skipped]);
  const total = useMemo(() => (txs ?? []).filter((t) => !t.categoryId).length, [txs]);
  const current = queue[0];
  const expense = useCategoriesByUsage('expense');
  const income = useCategoriesByUsage('income');
  const cats = current && current.amount > 0 ? income : expense;
  const sameMerchant = current ? queue.filter((t) => t.key === current.key).length : 0;

  const pick = async (c: Category) => {
    if (!current) return;
    tap();
    await setCategory(current.id, c.id);
    if (remember && current.key) {
      const { updated } = await learnRule(current, c.id);
      if (updated) toast(`${updated} autre${updated > 1 ? 's' : ''} « ${current.label} » classée${updated > 1 ? 's' : ''} aussi`);
    }
  };

  if (!txs) return null;

  return (
    <Page>
      <ScreenHeader back title="À classer" subtitle={current ? `${queue.length} restante${queue.length > 1 ? 's' : ''}` : undefined} />
      {!current ? (
        <EmptyState icon={<PartyPopper size={36} />} title={total ? 'Tu as tout passé en revue' : 'Tout est classé 🎉'} text={total ? `${total} opération${total > 1 ? 's' : ''} attendent encore, tu peux y revenir plus tard.` : 'Les prochaines opérations de ces marchands seront classées toutes seules.'}>
          {total > 0 && (
            <Button variant="soft" onClick={() => setSkipped(new Set())}>
              Revoir les opérations passées
            </Button>
          )}
          <Button onClick={() => nav('/')}>Retour à l'accueil</Button>
        </EmptyState>
      ) : (
        <>
          <AnimatePresence mode="popLayout">
            <motion.div key={current.id} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.22 }}>
              <Card className="mb-4 p-5 text-center">
                <p className="text-[13px] font-semibold text-muted">{formatDay(current.date, true)}</p>
                <Amount cents={current.amount} className="mt-1 block text-[36px] tracking-tight" />
                <p className="mt-1 text-lg font-bold">{current.label}</p>
                <p className="mt-1 line-clamp-2 text-[12px] text-muted">{current.rawLabel.replace(/\n/g, ' · ')}</p>
              </Card>
            </motion.div>
          </AnimatePresence>
          <CategoryGrid categories={cats} onPick={pick} />
          <label className="mt-4 flex min-h-[56px] items-center gap-3 rounded-2xl bg-surface px-4 shadow-soft">
            <span className="flex-1 text-[14px]">
              <b className="block">Retenir pour « {current.label} »</b>
              <span className="text-muted">{sameMerchant > 1 ? `classe aussi les ${sameMerchant - 1} autres d'un coup` : 'classée toute seule la prochaine fois'}</span>
            </span>
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-6 w-6 accent-[var(--accent)]" />
          </label>
          <Button variant="ghost" className="mt-2 w-full text-muted" onClick={() => setSkipped(new Set(skipped).add(current.id))}>
            <SkipForward size={18} /> Passer
          </Button>
        </>
      )}
    </Page>
  );
}
