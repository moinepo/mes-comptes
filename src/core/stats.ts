import { monthKey } from './dates';
import type { Balance, Category, Transaction } from './types';

export type CatMap = Map<string, Category>;

export const kindOf = (t: Transaction, cats: CatMap) => (t.categoryId ? cats.get(t.categoryId)?.kind : undefined);

/** Une dépense : débit (ou remboursement) hors catégories de transfert (épargne, retraits). */
export function isSpending(t: Transaction, cats: CatMap): boolean {
  const k = kindOf(t, cats);
  if (k === 'transfer' || k === 'income') return false;
  if (k === 'expense') return true;
  return t.amount < 0;
}

export function isIncome(t: Transaction, cats: CatMap): boolean {
  const k = kindOf(t, cats);
  if (k === 'income') return true;
  if (k == null) return t.amount > 0;
  return false;
}

export interface MonthSummary {
  spent: number; // centimes positifs
  income: number;
  byCategory: Map<string | null, number>; // dépenses nettes par catégorie
}

/** `untilDay` : ne compter que du 1er à ce jour du mois (comparaison à période égale). */
export function summarizeMonth(txs: Transaction[], key: string, cats: CatMap, untilDay = 31): MonthSummary {
  let spent = 0;
  let income = 0;
  const byCategory = new Map<string | null, number>();
  for (const t of txs) {
    if (monthKey(t.date) !== key || Number(t.date.slice(8)) > untilDay) continue;
    if (isSpending(t, cats)) {
      spent -= t.amount;
      byCategory.set(t.categoryId, (byCategory.get(t.categoryId) ?? 0) - t.amount);
    } else if (isIncome(t, cats)) income += t.amount;
  }
  return { spent, income, byCategory };
}

/**
 * Solde actuel = dernier solde connu (lu dans un relevé ou saisi)
 *   + opérations du relevé postérieures à ce solde
 *   + saisies manuelles "carte" pas encore apparues dans un relevé.
 * Les dépenses en espèces ne touchent pas le compte.
 */
export function currentBalance(anchor: Balance | null | undefined, txs: Transaction[]): number | null {
  if (!anchor) return null;
  let b = anchor.amount;
  for (const t of txs) {
    if (t.source === 'import' && t.date > anchor.date) b += t.amount;
    else if (t.source === 'manual' && t.status === 'pending' && t.payment !== 'cash') b += t.amount;
  }
  return b;
}
