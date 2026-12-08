import { normalize } from './text';
import type { Rule, Transaction } from './types';

/** Texte sur lequel les règles cherchent : libellé propre + libellé brut, normalisés. */
export function haystack(t: Pick<Transaction, 'label' | 'rawLabel'>): string {
  return ` ${normalize(t.label)} | ${normalize(t.rawLabel)} `.replace(/[*]/g, ' ').replace(/\s+/g, ' ');
}

function signOk(rule: Rule, amount: number) {
  return rule.sign === 'any' || (rule.sign === 'debit' ? amount < 0 : amount > 0);
}

/**
 * Tri : règles perso d'abord (les plus récentes en premier), puis règles fournies,
 * les motifs les plus longs (plus précis) avant les courts.
 */
export function sortRules(rules: Rule[]): Rule[] {
  return [...rules].sort((a, b) => {
    if (a.origin !== b.origin) return a.origin === 'user' ? -1 : 1;
    if (a.origin === 'user' && b.createdAt !== a.createdAt) return b.createdAt - a.createdAt;
    return b.pattern.length - a.pattern.length;
  });
}

export function findRule(t: Pick<Transaction, 'label' | 'rawLabel' | 'amount'>, sortedRules: Rule[]): Rule | null {
  const hay = haystack(t);
  for (const r of sortedRules) {
    const p = normalize(r.pattern);
    if (!p) continue;
    if (!signOk(r, t.amount)) continue;
    // le motif doit commencer un mot ("ACTION" ne trouve pas "TRANSACTION") ;
    // motif court (≤ 4 lettres) : mot entier pour éviter "CAF" dans "CAFE"
    const end = p.length <= 4 ? '(?![A-Z0-9])' : '';
    const match = new RegExp(`(?<![A-Z0-9])${escapeRe(p)}${end}`).test(hay);
    if (match) return r;
  }
  return null;
}

function escapeRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Applique les règles à une opération sans toucher à un choix fait à la main. */
export function categorize<T extends Transaction>(t: T, sortedRules: Rule[]): T {
  if (t.categorySource === 'manual') return t;
  const r = findRule(t, sortedRules);
  if (!r) return { ...t, categoryId: null, categorySource: 'none' };
  return { ...t, categoryId: r.categoryId, categorySource: 'rule', label: r.rename || t.label };
}

/** Motif proposé quand tu corriges une catégorie : la clé du marchand. */
export function suggestPattern(t: Pick<Transaction, 'key' | 'label'>): string {
  return (t.key || normalize(t.label)).trim();
}
