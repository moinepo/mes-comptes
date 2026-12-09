import { describe, expect, it } from 'vitest';
import { categorize, findRule, sortRules } from '../src/core/categorize';
import { DEFAULT_RULES } from '../src/core/defaults';
import { cleanLabel } from '../src/core/labels';
import type { Rule, Transaction } from '../src/core/types';

const tx = (raw: string, amount = -1000): Transaction => {
  const c = cleanLabel(raw);
  return { id: 'x', date: '2026-11-01', amount, rawLabel: raw, label: c.label, key: c.key, categoryId: null, categorySource: 'none', source: 'import', status: 'cleared', createdAt: 0 };
};
const rules = sortRules(DEFAULT_RULES);
const cat = (raw: string, amount?: number) => categorize(tx(raw, amount), rules).categoryId;

describe('catégorisation automatique', () => {
  it.each([
    ['ACHAT CB SNCF INTERNET 12.11.26', 'transport'],
    ['ACHAT CB UBER *EATS 16.10.26', 'restauration'],
    ['ACHAT CB UBER *ONE ME 25.10.26', 'abonnements'],
    ['ACHAT CB UBER *TRIP 25.10.26', 'transport'],
    ['ACHAT CB CARREFOUR CITY 02.11.26', 'courses'],
    ['ACHAT CB PLAYSTATION 22.10.26', 'loisirs'],
    ['ACHAT CB PHARMACIE DU PORT 13.10.26', 'sante'],
    ['CARTE X0674 08/11/26 RETRAIT DAB', 'retraits'],
  ])('%s → %s', (raw, expected) => expect(cat(raw)).toBe(expected));

  it('tient compte du sens : la CAF est un revenu seulement si elle te verse', () => {
    expect(cat('VIREMENT DE CAF BOUCHES DU RHONE', 12500)).toBe('revenus');
    expect(cat('VIREMENT DE CAF BOUCHES DU RHONE', -12500)).toBeNull();
  });

  it('ne confond pas un motif court avec un morceau de mot', () => {
    expect(cat('ACHAT CB CAFE DE LA GARE 12.11.26')).not.toBe('revenus'); // "CAF" ≠ "CAFE"
    expect(cat('ACHAT CB TRANSACTION DIVERSE 12.11.26')).toBeNull(); // "ACTION" ≠ "TRANSACTION"
  });

  it('laisse "à classer" ce qu’elle ne reconnaît pas', () => {
    const t = categorize(tx('ACHAT CB JEDOMIEU 27.10.26'), rules);
    expect(t.categoryId).toBeNull();
    expect(t.categorySource).toBe('none');
  });

  it('une règle perso passe avant les règles fournies', () => {
    const mine: Rule = { id: 'u1', pattern: 'UBER EATS', categoryId: 'sorties', sign: 'any', origin: 'user', createdAt: 1 };
    expect(categorize(tx('ACHAT CB UBER *EATS 16.10.26'), sortRules([...DEFAULT_RULES, mine])).categoryId).toBe('sorties');
  });

  it('ne touche jamais une catégorie choisie à la main', () => {
    const t = { ...tx('ACHAT CB SNCF 12.11.26'), categoryId: 'loisirs', categorySource: 'manual' as const };
    expect(categorize(t, rules).categoryId).toBe('loisirs');
  });

  it('une règle apprise sur la clé du marchand retrouve les variantes', () => {
    const t = tx('ACHAT CB JEDOMIEU 27.10.26');
    const learned: Rule = { id: 'u2', pattern: t.key, categoryId: 'courses', sign: 'any', origin: 'user', createdAt: 1 };
    expect(findRule(tx('ACHAT CB JEDOMIEU 03.11.26\nCARTE NUMERO 674'), [learned])?.categoryId).toBe('courses');
  });
});
