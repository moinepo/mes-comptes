import { categorize, findRule, sortRules, suggestPattern } from '../core/categorize';
import { reclassifyAll } from './classifier';
import { personTransfer } from '../core/classify';
import { cleanLabel } from '../core/labels';
import { normalize, uid } from '../core/text';
import type { Rule, Transaction } from '../core/types';
import { db, setSetting, SETTINGS } from './db';

export interface QuickAddInput {
  amount: number; // centimes, signe compris
  label: string;
  categoryId: string | null;
  date: string;
  note?: string;
  payment: 'card' | 'cash';
}

export async function addManual(input: QuickAddInput): Promise<Transaction> {
  const c = cleanLabel(input.label || 'Dépense');
  let t: Transaction = {
    id: uid(),
    date: input.date,
    amount: input.amount,
    rawLabel: input.label,
    label: input.label.trim() || c.label,
    key: c.key,
    categoryId: input.categoryId,
    categorySource: input.categoryId ? 'manual' : 'none',
    source: 'manual',
    payment: input.payment,
    status: input.payment === 'cash' ? 'cleared' : 'pending',
    note: input.note?.trim() || undefined,
    createdAt: Date.now(),
  };
  if (!t.categoryId) t = categorize(t, sortRules(await db.rules.toArray()));
  await db.transactions.add(t);
  return t;
}

export async function deleteTransaction(id: string): Promise<Transaction | undefined> {
  const t = await db.transactions.get(id);
  if (t) await db.transactions.delete(id);
  return t;
}

export async function restoreTransaction(t: Transaction) {
  await db.transactions.put(t);
}

export async function updateTransaction(id: string, patch: Partial<Transaction>) {
  await db.transactions.update(id, patch);
}

/** Change la catégorie d'une opération (choix manuel). */
export async function setCategory(id: string, categoryId: string | null) {
  await db.transactions.update(id, { categoryId, categorySource: categoryId ? 'manual' : 'none' });
}

/** Nombre d'autres opérations du même marchand qu'une nouvelle règle reclasserait. */
export async function similarCount(t: Transaction, categoryId: string): Promise<number> {
  const pattern = suggestPattern(t);
  const all = await db.transactions.toArray();
  const rule: Rule = { id: 'tmp', pattern, categoryId, sign: 'any', origin: 'user', createdAt: Date.now() };
  return all.filter((o) => o.id !== t.id && o.categorySource !== 'manual' && o.categoryId !== categoryId && findRule(o, [rule])).length;
}

/**
 * Apprentissage : crée la règle "ce marchand → cette catégorie" et l'applique
 * aux opérations existantes (sauf celles que tu as classées à la main).
 */
export async function learnRule(t: Transaction, categoryId: string): Promise<{ rule: Rule; updated: number }> {
  const pattern = suggestPattern(t);
  const existing = (await db.rules.where('origin').equals('user').toArray()).find((r) => normalize(r.pattern) === normalize(pattern));
  const rule: Rule = existing
    ? { ...existing, categoryId, createdAt: Date.now() }
    : { id: uid(), pattern, categoryId, sign: 'any', origin: 'user', createdAt: Date.now() };
  await db.rules.put(rule);
  const updated = await reapplyRules();
  return { rule, updated };
}

/** Recalcule la catégorie de toutes les opérations non classées à la main. */
export async function reapplyRules(): Promise<number> {
  return reclassifyAll();
}

export async function deleteRule(id: string) {
  await db.rules.delete(id);
  await reclassifyAll();
}

/**
 * Correction d'une catégorie : appliquée tout de suite, et retenue pour ce marchand
 * (sauf pour un virement entre personnes, où le nom ne suffit pas à décider).
 * Renvoie de quoi annuler.
 */
export async function correctCategory(t: Transaction, categoryId: string): Promise<{ learned: boolean; updated: number; undo: () => Promise<void> }> {
  const before = await db.transactions.toArray();
  const rulesBefore = await db.rules.toArray();
  await setCategory(t.id, categoryId);
  const learn = !personTransfer(t);
  let updated = 0;
  if (learn) updated = (await learnRule(t, categoryId)).updated;
  else await reclassifyAll();
  return {
    learned: learn,
    updated,
    undo: async () => {
      await db.transaction('rw', db.transactions, db.rules, async () => {
        await db.rules.clear();
        await db.rules.bulkPut(rulesBefore);
        await db.transactions.bulkPut(before);
      });
    },
  };
}

export async function setBalance(amount: number, date: string) {
  await setSetting(SETTINGS.balance, { amount, date });
}
