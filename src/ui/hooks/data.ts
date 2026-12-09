import { useLiveQuery } from 'dexie-react-hooks';
import { useMemo } from 'react';
import type { Balance, Category, Transaction } from '../../core/types';
import { db, SETTINGS } from '../../db/db';

export function useTransactions(): Transaction[] | undefined {
  return useLiveQuery(() => db.transactions.orderBy('date').reverse().toArray(), []);
}

export function useCategories(): Category[] {
  return useLiveQuery(() => db.categories.orderBy('order').toArray(), []) ?? [];
}

export function useCatMap() {
  const cats = useCategories();
  return useMemo(() => new Map(cats.map((c) => [c.id, c])), [cats]);
}

export function useSetting<T>(key: string): T | undefined {
  return useLiveQuery(async () => (await db.settings.get(key))?.value as T, [key]);
}

export const useBalance = () => useSetting<Balance | null>(SETTINGS.balance);

export function useUncategorizedCount(): number {
  return useLiveQuery(() => db.transactions.filter((t) => !t.categoryId).count(), []) ?? 0;
}

/** Catégories triées par fréquence d'usage (les plus utilisées d'abord). */
export function useCategoriesByUsage(kind: 'expense' | 'income'): Category[] {
  const cats = useCategories();
  const counts = useLiveQuery(async () => {
    const m = new Map<string, number>();
    await db.transactions.each((t) => t.categoryId && m.set(t.categoryId, (m.get(t.categoryId) ?? 0) + 1));
    return m;
  }, []);
  return useMemo(() => {
    // catégories du bon sens d'abord (par usage), puis les autres (ex. remboursement d'un ami → Restauration)
    const fits = (c: Category) => (kind === 'income' ? c.kind !== 'expense' : c.kind !== 'income');
    const byUse = (a: Category, b: Category) => (counts?.get(b.id) ?? 0) - (counts?.get(a.id) ?? 0) || a.order - b.order;
    const list = cats.filter((c) => !c.archived);
    return [...list.filter(fits).sort(byUse), ...list.filter((c) => !fits(c)).sort(byUse)];
  }, [cats, counts, kind]);
}

/** Opérations classées par supposition (l'appli n'était pas sûre) */
export function useGuessCount(): number {
  return useLiveQuery(() => db.transactions.filter((t) => t.categorySource === 'auto').count(), []) ?? 0;
}
