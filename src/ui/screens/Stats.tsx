import { BarChart3, Sparkles, TrendingDown, TrendingUp } from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo } from 'react';
import { monthKey, monthNameFromKey, shiftMonth, shortMonthFromKey, todayISO } from '../../core/dates';
import { formatEUR } from '../../core/money';
import { summarizeMonth } from '../../core/stats';
import { Page } from '../components/Layout';
import { Card, EmptyState, ScreenHeader, SectionTitle } from '../components/ui';
import { useCatMap, useTransactions } from '../hooks/data';

/** V1 : six derniers mois et évolution par catégorie. Graphiques détaillés en V3. */
export function Stats() {
  const txs = useTransactions();
  const cats = useCatMap();
  const now = monthKey(todayISO());
  const months = useMemo(() => Array.from({ length: 6 }, (_, i) => shiftMonth(now, i - 5)), [now]);
  const sums = useMemo(() => months.map((m) => ({ m, ...summarizeMonth(txs ?? [], m, cats) })), [months, txs, cats]);
  const max = Math.max(1, ...sums.flatMap((s) => [s.spent, s.income]));
  // comparaison à période égale : du 1er à aujourd'hui, ce mois-ci et le mois dernier
  const day = Number(todayISO().slice(8));
  const cur = sums[5];
  const prev = useMemo(() => ({ m: months[4], ...summarizeMonth(txs ?? [], months[4], cats, day) }), [months, txs, cats, day]);
  const deltas = [...new Set([...cur.byCategory.keys(), ...prev.byCategory.keys()])]
    .map((id) => ({ id, now: cur.byCategory.get(id) ?? 0, before: prev.byCategory.get(id) ?? 0 }))
    .map((d) => ({ ...d, diff: d.now - d.before }))
    .filter((d) => d.diff !== 0)
    .sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff))
    .slice(0, 6);

  if (!txs) return null;
  return (
    <Page>
      <ScreenHeader title="Stats" />
      {txs.length === 0 ? (
        <EmptyState icon={<BarChart3 size={34} />} title="Pas encore de chiffres" text="Importe un relevé pour voir l'évolution de tes dépenses." />
      ) : (
        <>
          <Card className="p-4">
            <div className="mb-3 flex gap-4 text-[13px] font-semibold text-muted">
              <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-accent" /> Dépenses</span>
              <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-good" /> Revenus</span>
            </div>
            <div className="flex h-44 items-end justify-between gap-2" role="img" aria-label="Dépenses et revenus des six derniers mois">
              {sums.map((s, i) => (
                <div key={s.m} className="flex flex-1 flex-col items-center gap-1.5">
                  <div className="flex h-36 w-full items-end justify-center gap-1">
                    <motion.div className="w-1/2 max-w-4 rounded-t-md bg-accent" initial={{ height: 0 }} animate={{ height: `${(s.spent / max) * 100}%` }} transition={{ delay: i * 0.05, duration: 0.6 }} />
                    <motion.div className="w-1/2 max-w-4 rounded-t-md bg-good" initial={{ height: 0 }} animate={{ height: `${(s.income / max) * 100}%` }} transition={{ delay: i * 0.05 + 0.05, duration: 0.6 }} />
                  </div>
                  <span className={`text-[12px] font-semibold ${s.m === now ? 'text-text' : 'text-muted'}`}>{shortMonthFromKey(s.m)}</span>
                </div>
              ))}
            </div>
          </Card>

          <SectionTitle title={`${monthNameFromKey(now)[0].toUpperCase()}${monthNameFromKey(now).slice(1)} vs ${monthNameFromKey(prev.m)}`} />
          <p className="-mt-2 mb-3 px-1 text-[13px] text-muted">Du 1er au {day} de chaque mois, pour comparer à période égale.</p>
          <Card className="px-4 py-1">
            {deltas.length === 0 && <p className="py-4 text-[15px] text-muted">Pas encore assez de données pour comparer.</p>}
            {deltas.map((d) => {
              const c = d.id ? cats.get(d.id) : null;
              const up = d.diff > 0;
              return (
                <div key={d.id ?? 'none'} className="flex items-center gap-3 border-b border-line py-3 last:border-0">
                  <span className={`grid h-9 w-9 place-items-center rounded-xl ${up ? 'bg-bad-soft text-bad' : 'bg-good-soft text-good'}`}>{up ? <TrendingUp size={18} /> : <TrendingDown size={18} />}</span>
                  <span className="flex-1">
                    <b className="block text-[15px]">{c?.name ?? 'À classer'}</b>
                    <span className="tabular text-[13px] text-muted">
                      {formatEUR(d.now)} contre {formatEUR(d.before)}
                    </span>
                  </span>
                  <span className={`tabular text-[15px] font-bold ${up ? 'text-bad' : 'text-good'}`}>{up ? '+' : '−'} {formatEUR(Math.abs(d.diff))}</span>
                </div>
              );
            })}
          </Card>
          <p className="mt-3 flex items-center gap-1.5 px-1 text-[13px] text-muted">
            <Sparkles size={14} /> Bientôt : camembert, bilan du mois et abonnements détectés.
          </p>
        </>
      )}
    </Page>
  );
}
