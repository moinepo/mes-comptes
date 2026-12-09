import { cleanLabel } from '../src/core/labels';
import { DEFAULT_CATEGORIES } from '../src/core/defaults';
import type { Transaction } from '../src/core/types';

let n = 0;
/** Opération importée, nettoyée comme à l'import. Montant en euros. */
export function tx(date: string, euros: number, raw: string, extra: Partial<Transaction> = {}): Transaction {
  const c = cleanLabel(raw);
  return {
    id: `t${++n}`,
    date,
    amount: Math.round(euros * 100),
    rawLabel: raw,
    label: c.label,
    key: c.key,
    categoryId: null,
    categorySource: 'none',
    source: 'import',
    status: 'cleared',
    createdAt: n,
    ...extra,
  };
}

export const cats = new Map(DEFAULT_CATEGORIES.map((c) => [c.id, c]));
