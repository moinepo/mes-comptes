import { describe, expect, it } from 'vitest';
import { classifyAll } from '../src/core/classify';
import { DEFAULT_RULES } from '../src/core/defaults';
import { categoryScores, savingsForMonth } from '../src/core/savings';
import type { Transaction } from '../src/core/types';
import { cats, tx } from './helpers';

const classify = (txs: Transaction[]) => {
  const changed = new Map(classifyAll(txs, DEFAULT_RULES).map((t) => [t.id, t]));
  return txs.map((t) => changed.get(t.id) ?? t);
};

describe('ce que tu aurais pu économiser', () => {
  const txs = classify([
    ...[20, 15, 25, 20].map((a, i) => tx(`2026-11-0${i + 1}`, -a, 'ACHAT CB UBER *EATS')),
    tx('2026-11-05', -13, 'ACHAT CB FIVE GUYS'),
    tx('2026-11-06', -9, 'ACHAT CB BURGER KING'),
    tx('2026-11-07', -20, 'ACHAT CB BETCLIC'),
    tx('2026-11-08', 5, 'VIREMENT INSTANTANE DE\nBetclic BetClic Enterprises Ltd'),
    tx('2026-11-09', -8, 'COMMISSION INTERVENTION'),
    tx('2026-11-10', -5.99, 'ACHAT CB UBER *ONE ME'),
    ...[1, 2, 3, 4].map((d) => tx(`2026-11-1${d}`, -1.2, 'ACHAT CB CAFE DE LA GARE')),
  ]);
  const { total, tips } = savingsForMonth(txs, cats, '2026-11');
  const tip = (id: string) => tips.find((t) => t.id === id)!;

  it('livraison : 80 € dépensés → 48 € économisables (60 %)', () => expect([tip('delivery').spent, tip('delivery').amount]).toEqual([8000, 4800]));
  it('repas dehors : un sur deux remplacé par un repas maison à 3 €', () => expect(tip('eatout').amount).toBe(Math.round(((1300 - 300) + (900 - 300)) / 2)));
  it('paris : perte nette 15 €', () => expect(tip('bets').amount).toBe(1500));
  it('frais bancaires : 100 %', () => expect(tip('fees').amount).toBe(800));
  it('petits achats répétés : la moitié', () => expect(tips.find((t) => t.id.startsWith('small-'))!.amount).toBe(240));
  it('total = somme des pistes, triées de la plus grosse à la plus petite', () => {
    expect(total).toBe(tips.reduce((a, t) => a + t.amount, 0));
    expect(tips[0].id).toBe('delivery');
  });
  it('Uber One rentabilisé avec 4 commandes : pas de piste', () => expect(tips.find((t) => t.id === 'uberone')).toBeUndefined());
});

describe('score du mois par catégorie', () => {
  it('compare à la moyenne des mois précédents, au prorata du mois en cours', () => {
    const txs = classify([
      tx('2026-09-30', -1, 'ACHAT CB X'), // début de l'historique
      tx('2026-10-10', -100, 'ACHAT CB CARREFOUR'),
      tx('2026-11-10', -100, 'ACHAT CB CARREFOUR'),
      tx('2026-12-05', -80, 'ACHAT CB CARREFOUR'), // 80 € au 15/12, attendu 100 × 15/31 ≈ 48 € → rouge
      tx('2026-10-03', -10, 'ACHAT CB SPOTIFY'),
      tx('2026-11-03', -10, 'ACHAT CB SPOTIFY'),
      tx('2026-12-03', -10, 'ACHAT CB SPOTIFY'),
    ]);
    const s = categoryScores(txs, cats, '2026-12', '2026-12-15');
    expect(s.find((x) => x.categoryId === 'courses')).toMatchObject({ level: 'bad', usual: 10000 });
    // un abonnement payé le 3 n'est pas « au-dessus de l'habitude »
    expect(s.find((x) => x.categoryId === 'abonnements')!.level).toBe('good');
    // trop tôt dans le mois pour juger les courses
    expect(categoryScores(txs, cats, '2026-12', '2026-12-06').find((x) => x.categoryId === 'courses')!.level).toBe('none');
  });
});
