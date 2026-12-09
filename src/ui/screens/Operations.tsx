import { Search, SearchX, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { dayHeading, monthNameFromKey } from '../../core/dates';
import { formatEUR } from '../../core/money';
import { isIncome, isSpending } from '../../core/stats';
import { normalize } from '../../core/text';
import type { Transaction } from '../../core/types';
import { useApp } from '../AppContext';
import { Page } from '../components/Layout';
import { TxRow } from '../components/TxRow';
import { Card, EmptyState } from '../components/ui';
import { useCatMap, useTransactions } from '../hooks/data';

type Filter = 'all' | 'todo' | 'out' | 'in';

export function Operations() {
  const txs = useTransactions();
  const cats = useCatMap();
  const { openTx, categorize, remove } = useApp();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>(params.get('filtre') === 'a-verifier' ? 'todo' : 'all');
  const [limit, setLimit] = useState(80);
  const catParam = params.get('cat');
  const monthParam = params.get('mois');
  const sentinel = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    if (!txs) return [];
    const words = normalize(q).split(' ').filter(Boolean);
    const amountQuery = q.match(/^\s*(\d+(?:[.,]\d{1,2})?)\s*€?\s*$/)?.[1]?.replace(',', '.');
    return txs.filter((t) => {
      if (filter === 'todo' && t.categorySource !== 'auto') return false;
      if (filter === 'out' && !isSpending(t, cats)) return false;
      if (filter === 'in' && !isIncome(t, cats)) return false;
      if (catParam && (catParam === 'none' ? t.categoryId : t.categoryId !== catParam)) return false;
      if (monthParam && !t.date.startsWith(monthParam)) return false;
      if (!words.length) return true;
      if (amountQuery && Math.abs(t.amount) === Math.round(Number(amountQuery) * 100)) return true;
      const hay = normalize(`${t.label} ${t.rawLabel} ${t.note ?? ''} ${t.categoryId ? cats.get(t.categoryId)?.name ?? '' : 'a classer'}`);
      return words.every((w) => hay.includes(w));
    });
  }, [txs, q, filter, cats, catParam, monthParam]);

  useEffect(() => setLimit(80), [q, filter, catParam, monthParam]);
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setLimit((l) => l + 80), { rootMargin: '600px' });
    io.observe(el);
    return () => io.disconnect();
  }, [filtered.length]);

  const total = filtered.reduce((s, t) => s + t.amount, 0);
  const groups = useMemo(() => {
    const out: Array<{ day: string; items: Transaction[] }> = [];
    for (const t of filtered.slice(0, limit)) {
      const g = out[out.length - 1];
      if (g?.day === t.date) g.items.push(t);
      else out.push({ day: t.date, items: [t] });
    }
    return out;
  }, [filtered, limit]);

  const chips: Array<{ id: Filter; label: string }> = [
    { id: 'all', label: 'Tout' },
    { id: 'todo', label: 'À vérifier' },
    { id: 'out', label: 'Dépenses' },
    { id: 'in', label: 'Revenus' },
  ];
  const scopeLabel = [catParam ? (catParam === 'none' ? 'À classer' : cats.get(catParam)?.name) : null, monthParam ? monthNameFromKey(monthParam, true) : null].filter(Boolean).join(' · ');

  return (
    <Page>
      <div className="pt-safe sticky top-0 z-20 -mx-5 bg-bg/90 px-5 pb-3 backdrop-blur-xl">
        <h1 className="pt-3 pb-3 text-[26px] leading-tight font-extrabold tracking-tight">Opérations</h1>
        <label className="flex min-h-12 items-center gap-2.5 rounded-2xl bg-surface px-4 shadow-soft">
          <Search size={19} className="text-muted" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Uber Eats, 12,50, courses…"
            className="min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted"
            enterKeyHint="search"
            aria-label="Rechercher"
          />
          {q && (
            <button onClick={() => setQ('')} aria-label="Effacer" className="-mr-2 p-2 text-muted">
              <X size={18} />
            </button>
          )}
        </label>
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
          {scopeLabel && (
            <button onClick={() => setParams({})} className="flex min-h-10 shrink-0 items-center gap-1.5 rounded-full bg-accent px-4 text-[14px] font-semibold text-on-accent">
              {scopeLabel} <X size={15} />
            </button>
          )}
          {chips.map((c) => (
            <button
              key={c.id}
              onClick={() => setFilter(c.id)}
              className={`min-h-10 shrink-0 rounded-full px-4 text-[14px] font-semibold transition ${filter === c.id ? 'bg-accent text-on-accent' : 'bg-surface text-text shadow-soft'}`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {txs && (q || filter !== 'all' || scopeLabel) && filtered.length > 0 && (
        <p className="mt-1 mb-1 px-1 text-[14px] text-muted">
          {filtered.length} opération{filtered.length > 1 ? 's' : ''} · total <b className="tabular text-text">{formatEUR(total, { sign: true })}</b>
        </p>
      )}

      {txs && filtered.length === 0 && (
        <EmptyState
          icon={<SearchX size={34} />}
          title={txs.length ? (filter === 'todo' ? 'Rien à vérifier 🎉' : 'Rien trouvé') : 'Aucune opération'}
          text={txs.length ? (filter === 'todo' ? 'Toutes les catégories sont sûres.' : 'Essaie un autre mot ou un autre filtre.') : 'Importe un relevé ou ajoute une dépense avec le bouton +.'}
        />
      )}

      {groups.map((g) => (
        <section key={g.day} className="mt-4">
          <h2 className="mb-2 px-1 text-[13px] font-bold tracking-wide text-muted uppercase">{dayHeading(g.day)}</h2>
          <Card className="overflow-hidden">
            {g.items.map((t) => (
              <TxRow key={t.id} tx={t} showDate={false} category={t.categoryId ? cats.get(t.categoryId) : null} onOpen={() => openTx(t)} onDelete={() => remove(t)} onCategorize={() => categorize(t)} />
            ))}
          </Card>
        </section>
      ))}
      <div ref={sentinel} />
    </Page>
  );
}
