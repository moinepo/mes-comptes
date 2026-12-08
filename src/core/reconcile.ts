import { daysBetween } from './dates';
import type { Transaction } from './types';

/**
 * Rapprochement : une saisie manuelle "carte" en attente est la même opération
 * qu'une ligne du relevé si le montant est identique et que la banque l'a
 * enregistrée entre 2 jours avant et 10 jours après la saisie.
 * Renvoie, pour chaque opération importée, la saisie manuelle à fusionner.
 */
export function matchPending<T extends Pick<Transaction, 'date' | 'amount'>>(
  imported: T[],
  pending: Transaction[],
): Map<T, Transaction> {
  const result = new Map<T, Transaction>();
  const free = new Set(pending.filter((p) => p.status === 'pending' && p.payment !== 'cash'));
  // les plus proches d'abord
  const pairs: Array<[T, Transaction, number]> = [];
  for (const t of imported)
    for (const p of free) {
      if (p.amount !== t.amount) continue;
      const lag = daysBetween(p.date, t.date);
      if (lag >= -2 && lag <= 10) pairs.push([t, p, Math.abs(lag)]);
    }
  pairs.sort((a, b) => a[2] - b[2]);
  for (const [t, p] of pairs) {
    if (result.has(t) || !free.has(p)) continue;
    result.set(t, p);
    free.delete(p);
  }
  return result;
}

/** Fusionne : on garde la ligne du relevé, enrichie de ce que tu avais saisi. */
export function merge(imported: Transaction, manual: Transaction): Transaction {
  return {
    ...imported,
    label: manual.label || imported.label,
    categoryId: manual.categoryId ?? imported.categoryId,
    categorySource: manual.categoryId ? 'manual' : imported.categorySource,
    note: manual.note || imported.note,
    reconciledManual: manual,
  };
}
