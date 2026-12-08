import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { monthKey, monthNameFromKey, shiftMonth, todayISO } from '../../core/dates';
import { formatEUR } from '../../core/money';
import { summarizeMonth } from '../../core/stats';
import { CategoryIcon } from '../icons';
import { Page } from '../components/Layout';
import { Bar, Card, EmptyState, ScreenHeader } from '../components/ui';
import { useCatMap, useTransactions } from '../hooks/data';
import { Wallet } from 'lucide-react';

export function MonthSwitcher({ month, setMonth }: { month: string; setMonth: (m: string) => void }) {
  const current = monthKey(todayISO());
  return (
    <div className="mb-4 flex items-center justify-between rounded-2xl bg-surface p-1.5 shadow-soft">
      <button onClick={() => setMonth(shiftMonth(month, -1))} className="grid h-11 w-11 place-items-center rounded-xl active:bg-surface-2" aria-label="Mois précédent">
        <ChevronLeft />
      </button>
      <span className="text-[16px] font-bold first-letter:uppercase">{monthNameFromKey(month, month.slice(0, 4) !== current.slice(0, 4))}</span>
      <button onClick={() => setMonth(shiftMonth(month, 1))} disabled={month >= current} className="grid h-11 w-11 place-items-center rounded-xl active:bg-surface-2 disabled:opacity-25" aria-label="Mois suivant">
        <ChevronRight />
      </button>
    </div>
  );
}

/** V1 : dépenses du mois par catégorie. Les enveloppes (budgets) arrivent en V2. */
export function Budgets() {
  const txs = useTransactions();
  const cats = useCatMap();
  const [month, setMonth] = useState(monthKey(todayISO()));
  const sum = useMemo(() => summarizeMonth(txs ?? [], month, cats), [txs, month, cats]);
  const rows = [...sum.byCategory.entries()].filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  const max = rows[0]?.[1] ?? 1;

  return (
    <Page>
      <ScreenHeader title="Budgets" subtitle={`${formatEUR(sum.spent)} dépensés`} />
      <MonthSwitcher month={month} setMonth={setMonth} />
      <div className="mb-4 flex gap-3 rounded-2xl bg-accent-soft p-4 text-[14px] leading-relaxed">
        <Sparkles size={18} className="mt-0.5 shrink-0" />
        <span>
          <b>Bientôt :</b> une enveloppe par catégorie, avec une barre verte, orange ou rouge et une alerte à 80 % et à 100 %.
        </span>
      </div>
      {rows.length === 0 ? (
        <EmptyState icon={<Wallet size={34} />} title="Aucune dépense ce mois-ci" text="Elles apparaîtront ici, rangées par catégorie." />
      ) : (
        <Card className="px-4 py-1">
          {rows.map(([id, v]) => {
            const c = id ? cats.get(id) : null;
            return (
              <Link key={id ?? 'none'} to={`/operations?cat=${id ?? 'none'}&mois=${month}`} className="flex items-center gap-3 border-b border-line py-3.5 last:border-0">
                <CategoryIcon category={c} size={38} />
                <span className="min-w-0 flex-1">
                  <span className="mb-2 flex justify-between text-[15px]">
                    <b className="truncate">{c?.name ?? 'À classer'}</b>
                    <span className="tabular font-semibold">{formatEUR(v)}</span>
                  </span>
                  <Bar ratio={v / max} color={c?.color ?? 'var(--muted)'} />
                </span>
              </Link>
            );
          })}
        </Card>
      )}
    </Page>
  );
}
