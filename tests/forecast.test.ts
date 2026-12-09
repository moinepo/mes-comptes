import { describe, expect, it } from 'vitest';
import { classifyAll } from '../src/core/classify';
import { DEFAULT_RULES } from '../src/core/defaults';
import { buildForecast, canIBuy, dailyRates } from '../src/core/forecast';
import { detectSeries } from '../src/core/recurring';
import type { Balance, Planned, Transaction } from '../src/core/types';
import { cats, tx } from './helpers';

const classify = (txs: Transaction[]) => {
  const changed = new Map(classifyAll(txs, DEFAULT_RULES).map((t) => [t.id, t]));
  return txs.map((t) => changed.get(t.id) ?? t);
};
const forecastOf = (txs: Transaction[], anchor: Balance, today: string, planned: Planned[] = [], cushion = 5000) => {
  const all = classify(txs);
  const series = detectSeries(all, cats, anchor.date, all.reduce((m, t) => (t.date < m ? t.date : m), anchor.date));
  return { f: buildForecast({ txs: all, cats, anchor, series, planned, cushion, today })!, series };
};

describe('détection des rentrées et charges régulières', () => {
  const txs = classify([
    tx('2026-10-15', 125, 'VIREMENT DE CAF BOUCHES DU RHONE'),
    tx('2026-11-13', 125, 'VIREMENT DE CAF BOUCHES DU RHONE'),
    tx('2026-11-05', 145.4, 'VIREMENT DE DDFIP BOURSE 10-2026'),
    tx('2026-10-30', 330, 'VIREMENT INSTANTANE DE\nM OU MME DUPONT SYLVIE'),
    tx('2026-11-09', 200, 'VIREMENT INSTANTANE DE\nM OU MME DUPONT SYLVIE'),
    tx('2026-10-25', -5.99, 'ACHAT CB UBER *ONE ME 25.10.26'),
    tx('2026-11-03', -5.99, 'ACHAT CB SPOTIFY 02.11.26'),
    tx('2026-10-03', -5.99, 'ACHAT CB SPOTIFY 02.10.26'),
    tx('2026-10-20', -12, 'ACHAT CB UBER *EATS'),
    tx('2026-10-29', -15, 'ACHAT CB UBER *EATS'),
    tx('2026-11-02', -18, 'ACHAT CB UBER *EATS'),
    tx('2026-10-24', -47.05, 'ACHAT CB FRANPRIX 24.10.26'),
    tx('2026-11-24', -51.43, 'ACHAT CB FRANPRIX 24.11.26'),
  ]);
  const s = detectSeries(txs, cats, '2026-11-24', '2026-10-03');
  const by = (label: string) => s.find((x) => x.label === label);

  it('CAF : mensuelle, sûre, vers le 14', () => expect(by('CAF')).toMatchObject({ cadence: 'monthly', sure: true, amount: 12500, day: 14 }));
  it('Bourse vue une fois : mensuelle et sûre (type connu)', () => expect(by('Bourse')).toMatchObject({ cadence: 'monthly', sure: true, day: 5 }));
  it('virements des parents : rentrée irrégulière, pas sûre', () => {
    const p = by('Virement de Dupont Sylvie')!;
    expect(p).toMatchObject({ cadence: 'irregular', sure: false });
    expect(p.monthlyAverage).toBe(Math.round(53000 / (53 / 30.44))); // 530 € sur 53 jours
  });
  it('abonnements : Spotify et Uber One', () => {
    expect(by('Spotify')).toMatchObject({ kind: 'expense', cadence: 'monthly' });
    expect(by('Uber One')).toMatchObject({ kind: 'expense', cadence: 'monthly' });
  });
  it('Uber Eats (plusieurs fois par mois) n’est pas une charge fixe', () => expect(by('Uber Eats')).toBeUndefined());
  it('des courses une fois par mois au même magasin non plus', () => expect(by('Franprix')).toBeUndefined());
});

describe('coach : combien je peux dépenser', () => {
  // Cas calculable à la main : pas de dépenses courantes, CAF +125 le 14, Spotify −5,99 le 3.
  const base = [
    tx('2026-10-14', 125, 'VIREMENT DE CAF'),
    tx('2026-11-14', 125, 'VIREMENT DE CAF'),
    tx('2026-10-03', -5.99, 'ACHAT CB SPOTIFY'),
    tx('2026-11-03', -5.99, 'ACHAT CB SPOTIFY'),
    tx('2026-12-03', -5.99, 'ACHAT CB SPOTIFY'),
  ];
  const { f } = forecastOf(base, { amount: 10000, date: '2026-12-08' }, '2026-12-08');

  it('solde à jour, aucune dépense courante', () => {
    expect(f.staleDays).toBe(0);
    expect(f.rates.essential).toBe(0);
    expect(f.prudent.today).toBe(10000);
  });
  it('horizon : fin du mois prolongée jusqu’à la veille de la CAF de janvier', () => expect(f.horizon).toBe('2027-01-13'));
  it('le point le plus bas est aujourd’hui (100 €) → 100 − 50 de coussin = 50 € sans risque', () => {
    expect(f.prudent.lowest).toEqual({ date: '2026-12-08', amount: 10000 });
    expect(f.prudent.safe).toBe(5000);
  });
  it('les prochains événements sont listés dans l’ordre', () => {
    expect(f.upcoming.map((e) => [e.date, e.amount])).toEqual([
      ['2026-12-14', 12500],
      ['2027-01-03', -599],
      ['2027-01-14', 12500],
    ]);
  });

  it('Puis-je acheter 20 € ? → oui', () => {
    const v = canIBuy(f, 2000);
    expect(v.answer).toBe('yes');
    expect(v.leftPrudent).toBe(3000);
  });
  it('Puis-je acheter 40 € ? → oui mais serré', () => expect(canIBuy(f, 4000).answer).toBe('tight'));
  it('Puis-je acheter 120 € ? → pas maintenant, possible dès la CAF du 14', () => {
    const v = canIBuy(f, 12000);
    expect(v.answer).toBe('no');
    expect(v.safeFrom).toBe('2026-12-14');
  });

  it('une charge prévue par toi est réservée', () => {
    const loyer: Planned = { id: 'p1', label: 'Loyer', amount: -3000, frequency: 'monthly', day: 10, sure: true };
    const { f: g } = forecastOf(base, { amount: 10000, date: '2026-12-08' }, '2026-12-08', [loyer]);
    // 100 € → 70 € le 10 (avant la CAF) → 70 − 50 = 20 €
    expect(g.prudent.safe).toBe(2000);
    expect(g.prudent.lowest.date).toBe('2026-12-10');
  });
});

describe('coach : dépenses courantes, rentrées incertaines, relevé ancien', () => {
  const days = Array.from({ length: 30 }, (_, i) => `2026-11-${String(i + 1).padStart(2, '0')}`);
  const txs = [
    ...days.map((d) => tx(d, -5, 'ACHAT CB CARREFOUR CITY')), // courses : 5 €/jour (essentiel)
    ...days.filter((_, i) => i % 3 === 0).map((d) => tx(d, -6, 'ACHAT CB BURGER KING')), // plaisir : 2 €/jour
    tx('2026-11-14', 125, 'VIREMENT DE CAF'),
    tx('2026-11-02', 300, 'VIREMENT INSTANTANE DE\nM OU MME DUPONT SYLVIE'),
    tx('2026-11-20', 150, 'VIREMENT INSTANTANE DE\nM OU MME DUPONT SYLVIE'),
    tx('2026-11-21', -400, 'ACHAT CB APPLE STORE'), // exceptionnelle : exclue des moyennes
  ];

  it('moyennes journalières : essentiel 5 €, plaisir 2 €, l’achat exceptionnel est exclu', () => {
    const all = classify(txs);
    const series = detectSeries(all, cats, '2026-11-30', '2026-11-01');
    const r = dailyRates(all, cats, series, '2026-11-30');
    expect(Math.round(r.essential)).toBe(500);
    expect(Math.round(r.discretionary)).toBe(200);
    expect(r.exceptional).toHaveLength(1);
  });

  const { f } = forecastOf(txs, { amount: 30000, date: '2026-11-30' }, '2026-12-08');
  it('relevé vieux de 8 jours : solde estimé avec les dépenses habituelles (7 €/jour)', () => {
    expect(f.staleDays).toBe(8);
    expect(f.gapSpending.probable).toBe(8 * 700);
    expect(f.gapSpending.prudent).toBe(Math.round(8 * 700 * 1.2));
  });
  it('les virements irréguliers ne comptent que dans le scénario probable', () => {
    expect(f.rates.irregularIncome).toBeGreaterThan(0);
    expect(f.probable.safe).toBeGreaterThan(f.prudent.safe);
    expect(f.extra).toBe(f.probable.safe - f.prudent.safe);
  });
  it('sans risque : jamais plus que le solde estimé moins le coussin', () => {
    expect(f.prudent.safe).toBeLessThanOrEqual(f.prudent.today - 5000);
    expect(f.prudent.safe).toBeGreaterThanOrEqual(0);
  });
});

describe('rentrée en retard', () => {
  const txs = [tx('2026-09-14', 125, 'VIREMENT DE CAF'), tx('2026-10-14', 125, 'VIREMENT DE CAF')];
  // relevé du 20/11 : la CAF du 14/11 n'est pas arrivée
  const loyer: Planned = { id: 'p1', label: 'Loyer', amount: -8000, frequency: 'monthly', day: 25, sure: true };
  const { f } = forecastOf(txs, { amount: 10000, date: '2026-11-20' }, '2026-11-20', [loyer]);
  it('elle est signalée, comptée dans le probable mais pas dans le prudent', () => {
    expect(f.late.map((e) => e.label)).toEqual(['CAF']);
    expect(f.probable.safe).toBeGreaterThan(f.prudent.safe);
    expect(canIBuy(f, 10000).dependsOn).toContain('CAF');
  });
});

describe('rentrée irrégulière confirmée (« mes parents m’envoient environ 300 € par mois »)', () => {
  const txs = [
    tx('2026-10-02', 200, 'VIREMENT INSTANTANE DE\nM OU MME DUPONT SYLVIE'),
    tx('2026-10-09', 100, 'VIREMENT INSTANTANE DE\nM OU MME DUPONT SYLVIE'),
    tx('2026-11-03', 120, 'VIREMENT INSTANTANE DE\nM OU MME DUPONT SYLVIE'),
  ];
  const anchor = { amount: 10000, date: '2026-11-20' };
  const { f: before, series } = forecastOf(txs, anchor, '2026-11-20');
  const parents = series.find((s) => s.cadence === 'irregular')!;
  const confirm: Planned = { id: 'p', label: parents.label, amount: 30000, frequency: 'monthly', day: 3, sure: true, seriesId: parents.id };
  const { f } = forecastOf(txs, anchor, '2026-11-20', [confirm]);

  it('avant : pas comptée dans le prudent', () => expect(before.upcoming.some((e) => e.seriesId === parents.id)).toBe(false));
  it('après : le reste du mois (180 €) arrive en retard, puis 300 € le 3 décembre', () => {
    const ev = f.upcoming.filter((e) => e.seriesId === parents.id).slice(0, 2);
    expect(ev.map((e) => [e.date, e.amount])).toEqual([['2026-11-21', 18000], ['2026-12-03', 30000]]);
  });
  it('n’est plus comptée en plus comme rentrée irrégulière (pas de double comptage)', () => expect(f.rates.irregularIncome).toBe(0));
  it('compte dans le prudent à partir du 3 décembre (+300 €)', () => {
    const i = 13; // 20/11 + 13 jours = 03/12
    expect(f.timeline.prudent[i] - before.timeline.prudent[i]).toBe(30000);
    expect(f.horizon).toBe('2026-12-02'); // l'horizon s'arrête la veille de cette rentrée sûre
  });
});
