import { Bike, ChevronLeft, ChevronRight, Coffee, Dices, Landmark, PiggyBank, Repeat, UtensilsCrossed } from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { monthKey, monthNameFromKey, shiftMonth, shortMonthFromKey, todayISO } from '../../core/dates';
import { euros, formatEUR } from '../../core/money';
import { categoryScores, savingsForMonth, subscriptions, type SavingTip } from '../../core/savings';
import { summarizeMonth } from '../../core/stats';
import { Page } from '../components/Layout';
import { Bar, Card, EmptyState, SectionTitle } from '../components/ui';
import { useCoach } from '../hooks/coach';
import { useCatMap, useTransactions } from '../hooks/data';
import { CategoryIcon } from '../icons';

const TIP_ICONS: Record<SavingTip['icon'], typeof Bike> = {
  delivery: Bike,
  food: UtensilsCrossed,
  bet: Dices,
  fees: Landmark,
  small: Coffee,
  subscription: Repeat,
};

const LEVEL = {
  good: { text: 'dans tes habitudes', cls: 'text-good' },
  warn: { text: 'un peu plus que d’habitude', cls: 'text-warn' },
  bad: { text: 'bien plus que d’habitude', cls: 'text-bad' },
  none: { text: '', cls: 'text-muted' },
} as const;

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** Le bilan du mois : reçu, dépensé, ce que tu aurais pu économiser, catégories, abonnements. */
export function Bilan() {
  const txs = useTransactions();
  const cats = useCatMap();
  const coach = useCoach();
  const today = todayISO();
  const now = monthKey(today);
  // par défaut : le mois le plus récent qui a des opérations
  const latest = txs?.[0] ? monthKey(txs[0].date) : now;
  const [picked, setPicked] = useState<string | null>(null);
  const month = picked ?? latest;
  const first = txs?.length ? monthKey(txs[txs.length - 1].date) : now;

  const sum = useMemo(() => summarizeMonth(txs ?? [], month, cats), [txs, month, cats]);
  const savings = useMemo(() => savingsForMonth(txs ?? [], cats, month, coach?.series ?? []), [txs, cats, month, coach]);
  const scores = useMemo(() => categoryScores(txs ?? [], cats, month, today), [txs, cats, month, today]);
  const subs = useMemo(() => subscriptions(coach?.series ?? []), [coach]);
  const months = useMemo(() => Array.from({ length: 6 }, (_, i) => shiftMonth(latest, i - 5)), [latest]);
  const history = useMemo(() => months.map((m) => ({ m, ...summarizeMonth(txs ?? [], m, cats) })), [months, txs, cats]);
  const max = Math.max(1, ...history.flatMap((s) => [s.spent, s.income]));

  if (!txs) return null;
  const diff = sum.income - sum.spent;
  const maxScore = scores[0]?.spent ?? 1;

  return (
    <Page>
      <header className="pt-safe mb-4">
        <h1 className="pt-3 text-[30px] leading-tight font-extrabold tracking-tight">Bilan</h1>
      </header>
      {txs.length === 0 ? (
        <EmptyState icon={<PiggyBank size={34} />} title="Pas encore de chiffres" text="Importe un relevé pour voir ton bilan du mois." />
      ) : (
        <>
          <div className="mb-3 flex items-center justify-between">
            <button onClick={() => setPicked(shiftMonth(month, -1))} disabled={month <= first} className="grid h-11 w-11 place-items-center rounded-xl bg-surface shadow-soft disabled:opacity-30" aria-label="Mois précédent">
              <ChevronLeft size={22} />
            </button>
            <h2 className="text-[19px] font-bold">{cap(monthNameFromKey(month, true))}</h2>
            <button onClick={() => setPicked(shiftMonth(month, 1))} disabled={month >= now} className="grid h-11 w-11 place-items-center rounded-xl bg-surface shadow-soft disabled:opacity-30" aria-label="Mois suivant">
              <ChevronRight size={22} />
            </button>
          </div>

          <Card className="grid grid-cols-3 divide-x divide-line py-4 text-center">
            <div className="px-1">
              <p className="text-[13px] text-muted">Reçu</p>
              <p className="tabular mt-0.5 text-[17px] font-extrabold text-good">{euros(sum.income)}</p>
            </div>
            <div className="px-1">
              <p className="text-[13px] text-muted">Dépensé</p>
              <p className="tabular mt-0.5 text-[17px] font-extrabold">{euros(sum.spent)}</p>
            </div>
            <div className="px-1">
              <p className="text-[13px] text-muted">{diff >= 0 ? 'Mis de côté' : 'En plus'}</p>
              <p className={`tabular mt-0.5 text-[17px] font-extrabold ${diff >= 0 ? 'text-good' : 'text-bad'}`}>{euros(Math.abs(diff))}</p>
            </div>
          </Card>

          <SectionTitle title="Tu aurais pu économiser" action={savings.total > 0 ? <span className="tabular text-[17px] font-extrabold text-accent">{euros(savings.total)}</span> : undefined} />
          <Card className="px-4 py-1">
            {savings.tips.length === 0 ? (
              <p className="py-4 text-[15px] text-muted">Rien à signaler : pas de dépense facile à éviter ce mois-ci. Bravo 👏</p>
            ) : (
              savings.tips.map((t) => {
                const Icon = TIP_ICONS[t.icon];
                return (
                  <div key={t.id} className="flex gap-3 border-b border-line py-3.5 last:border-0">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
                      <Icon size={20} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <b className="text-[15px]">{t.title}</b>
                        <span className="tabular shrink-0 font-extrabold text-good">{euros(t.amount)}</span>
                      </div>
                      <p className="mt-0.5 text-[13px] leading-snug text-muted">{t.detail}</p>
                    </div>
                  </div>
                );
              })
            )}
          </Card>
          {savings.total > 0 && <p className="mt-2 px-1 text-[13px] text-muted">Des estimations réalistes, pas des reproches : à toi de voir ce qui vaut le coup.</p>}

          <SectionTitle title="Par catégorie" />
          <Card className="px-4 py-1">
            {scores.length === 0 && <p className="py-4 text-[15px] text-muted">Aucune dépense ce mois-ci.</p>}
            {scores.map((s) => {
              const c = cats.get(s.categoryId);
              const lv = LEVEL[s.level];
              return (
                <Link key={s.categoryId} to={`/operations?cat=${s.categoryId}&mois=${month}`} className="flex items-center gap-3 border-b border-line py-3 last:border-0">
                  <CategoryIcon category={c} size={36} />
                  <div className="min-w-0 flex-1">
                    <div className="mb-1.5 flex items-baseline justify-between gap-2">
                      <span className="truncate text-[15px] font-semibold">{c?.name ?? 'Autre'}</span>
                      <span className="tabular shrink-0 text-[15px] font-bold">{formatEUR(s.spent)}</span>
                    </div>
                    <Bar ratio={s.spent / maxScore} color={c?.color ?? 'var(--muted)'} />
                    {s.usual != null && (
                      <p className={`mt-1 text-[12px] font-semibold ${lv.cls}`}>
                        {lv.text && `${lv.text} · `}
                        <span className="font-normal text-muted">d’habitude {euros(s.usual)}/mois</span>
                      </p>
                    )}
                  </div>
                </Link>
              );
            })}
          </Card>

          {subs.length > 0 && (
            <>
              <SectionTitle title="Abonnements" action={<span className="tabular text-[14px] font-semibold text-muted">{formatEUR(subs.reduce((a, s) => a + s.yearly, 0))}/an</span>} />
              <Card className="px-4 py-1">
                {subs.map((s) => (
                  <div key={s.id} className="flex items-center justify-between gap-3 border-b border-line py-3 last:border-0">
                    <span className="min-w-0 truncate text-[15px] font-semibold">{s.label}</span>
                    <span className="shrink-0 text-right">
                      <b className="tabular block text-[15px]">{formatEUR(s.monthly)}/mois</b>
                      <span className="tabular text-[12px] text-muted">{formatEUR(s.yearly)}/an</span>
                    </span>
                  </div>
                ))}
              </Card>
            </>
          )}

          <SectionTitle title="6 derniers mois" />
          <Card className="p-4">
            <div className="mb-3 flex gap-4 text-[13px] font-semibold text-muted">
              <span className="flex items-center gap-1.5">
                <i className="h-2.5 w-2.5 rounded-full bg-accent" /> Dépensé
              </span>
              <span className="flex items-center gap-1.5">
                <i className="h-2.5 w-2.5 rounded-full bg-good" /> Reçu
              </span>
            </div>
            <div className="flex h-40 items-end justify-between gap-2" role="img" aria-label="Dépenses et rentrées des six derniers mois">
              {history.map((s, i) => (
                <button key={s.m} onClick={() => setPicked(s.m)} className="flex flex-1 flex-col items-center gap-1.5">
                  <div className="flex h-32 w-full items-end justify-center gap-1">
                    <motion.div className="w-1/2 max-w-4 rounded-t-md bg-accent" initial={{ height: 0 }} animate={{ height: `${(s.spent / max) * 100}%` }} transition={{ delay: i * 0.05, duration: 0.6 }} />
                    <motion.div className="w-1/2 max-w-4 rounded-t-md bg-good" initial={{ height: 0 }} animate={{ height: `${(s.income / max) * 100}%` }} transition={{ delay: i * 0.05 + 0.05, duration: 0.6 }} />
                  </div>
                  <span className={`text-[12px] font-semibold ${s.m === month ? 'text-text' : 'text-muted'}`}>{shortMonthFromKey(s.m)}</span>
                </button>
              ))}
            </div>
          </Card>
        </>
      )}
    </Page>
  );
}
