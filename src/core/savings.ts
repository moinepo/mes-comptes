import { DELIVERY, GAMBLING } from './defaults';
import { lastDayOfMonth, monthKey, shiftMonth } from './dates';
import type { Series } from './recurring';
import { isSpending, type CatMap } from './stats';
import { normalize } from './text';
import type { Transaction } from './types';

/**
 * Récap « ce que tu aurais pu économiser » sur un mois.
 * Chaque piste donne un montant réaliste et sa méthode de calcul, sans jugement.
 */
export interface SavingTip {
  id: string;
  title: string;
  detail: string;
  amount: number; // centimes économisables
  spent: number; // centimes dépensés concernés
  count: number;
  icon: 'delivery' | 'food' | 'bet' | 'fees' | 'small' | 'subscription';
}

const FIXED_CATS = new Set(['abonnements', 'logement', 'etudes']);

/** prix moyen d'un repas fait maison */
export const HOME_MEAL = 300;

export function savingsForMonth(txs: Transaction[], cats: CatMap, month: string, series: Series[] = []): { total: number; tips: SavingTip[] } {
  const inMonth = txs.filter((t) => monthKey(t.date) === month);
  const debits = inMonth.filter((t) => t.amount < 0 && isSpending(t, cats));
  const tips: SavingTip[] = [];
  const sum = (xs: Transaction[]) => xs.reduce((a, t) => a - t.amount, 0);
  const plural = (n: number, w: string) => `${n} ${w}${n > 1 ? 's' : ''}`;

  // 1. Livraison de repas : cuisiner coûte environ 40 % du prix livré
  const delivery = debits.filter((t) => DELIVERY.includes(t.label));
  if (delivery.length) {
    const spent = sum(delivery);
    tips.push({ id: 'delivery', icon: 'delivery', title: 'Repas livrés', count: delivery.length, spent, amount: Math.round(spent * 0.6), detail: `${plural(delivery.length, 'commande')}. Les mêmes repas faits maison coûtent environ 40 % du prix livré.` });
  }

  // 2. Restauration (hors livraison et Crous) : un repas sur deux remplacé par un repas maison
  const eatOut = debits.filter((t) => t.categoryId === 'restauration' && !DELIVERY.includes(t.label) && !/CROUS/.test(normalize(t.label)));
  const eatOutSaving = Math.round(eatOut.reduce((a, t) => a + Math.max(0, -t.amount - HOME_MEAL), 0) * 0.5);
  if (eatOut.length >= 2 && eatOutSaving > 0) {
    tips.push({ id: 'eatout', icon: 'food', title: 'Repas dehors', count: eatOut.length, spent: sum(eatOut), amount: eatOutSaving, detail: `${plural(eatOut.length, 'repas')}. En remplacer un sur deux par un repas maison (≈ 3 €).` });
  }

  // 3. Paris et jeux d'argent : perte nette du mois
  const bets = inMonth.filter((t) => GAMBLING.includes(t.label));
  const net = bets.reduce((a, t) => a + t.amount, 0);
  if (net < 0) {
    const out = -bets.filter((t) => t.amount < 0).reduce((a, t) => a + t.amount, 0);
    const back = bets.filter((t) => t.amount > 0).reduce((a, t) => a + t.amount, 0);
    tips.push({ id: 'bets', icon: 'bet', title: "Paris en ligne", count: bets.length, spent: out, amount: -net, detail: `Misé ${fmt(out)}, récupéré ${fmt(back)}.` });
  }

  // 4. Frais bancaires : évitables
  const fees = debits.filter((t) => /\b(FRAIS|COMMISSION|AGIOS|COTISATION|INCIDENT)\b/.test(normalize(t.rawLabel)));
  if (fees.length) {
    const spent = sum(fees);
    tips.push({ id: 'fees', icon: 'fees', title: 'Frais bancaires', count: fees.length, spent, amount: spent, detail: 'Souvent évitables en restant au-dessus de 0 € (le coach est là pour ça).' });
  }

  // 5. Petits achats répétés (moins de 6 €, au moins 4 fois au même endroit, hors courses)
  const small = new Map<string, Transaction[]>();
  for (const t of debits) {
    if (-t.amount >= 600 || cats.get(t.categoryId ?? '')?.essential || DELIVERY.includes(t.label)) continue;
    small.set(t.key, [...(small.get(t.key) ?? []), t]);
  }
  for (const [key, list] of small) {
    if (list.length < 4) continue;
    const spent = sum(list);
    tips.push({ id: `small-${key}`, icon: 'small', title: `Petits achats · ${list[0].label}`, count: list.length, spent, amount: Math.round(spent / 2), detail: `${plural(list.length, 'fois')} ce mois-ci. En diviser le nombre par deux.` });
  }

  // 6. Uber One peu rentabilisé (moins de 3 commandes Uber Eats dans le mois)
  const uberOne = debits.filter((t) => t.label === 'Uber One');
  const uberEats = debits.filter((t) => t.label === 'Uber Eats').length;
  if (uberOne.length && uberEats < 3) {
    const spent = sum(uberOne);
    tips.push({ id: 'uberone', icon: 'subscription', title: 'Uber One', count: uberOne.length, spent, amount: spent, detail: `Seulement ${plural(uberEats, 'commande')} Uber Eats : l'abonnement est rentable à partir d'environ 3 par mois.` });
  }

  void series;
  tips.sort((a, b) => b.amount - a.amount);
  return { total: tips.reduce((a, t) => a + t.amount, 0), tips };
}

const fmt = (c: number) => `${(c / 100).toFixed(2).replace('.', ',')} €`;

/** Abonnements et charges fixes détectés, avec coût mensuel et annuel. */
export function subscriptions(series: Series[]) {
  return series
    .filter((s) => s.kind === 'expense' && s.cadence === 'monthly' && s.categoryId !== 'logement')
    .map((s) => ({ id: s.id, label: s.label, monthly: -s.amount, yearly: -s.amount * 12, categoryId: s.categoryId }))
    .sort((a, b) => b.monthly - a.monthly);
}

/**
 * Score du mois par catégorie : dépenses comparées à ta moyenne des mois précédents
 * (au prorata des jours écoulés pour le mois en cours).
 */
export function categoryScores(txs: Transaction[], cats: CatMap, month: string, today: string) {
  const spentIn = (m: string, until = 31) => {
    const map = new Map<string, number>();
    for (const t of txs) {
      if (monthKey(t.date) !== m || Number(t.date.slice(8)) > until || !isSpending(t, cats) || !t.categoryId) continue;
      map.set(t.categoryId, (map.get(t.categoryId) ?? 0) - t.amount);
    }
    return map;
  };
  const firstMonth = txs.reduce((m, t) => (t.date < m ? t.date : m), today).slice(0, 7);
  const prev = [1, 2, 3].map((i) => shiftMonth(month, -i)).filter((m) => m >= firstMonth && m > firstMonth); // mois complets seulement
  const current = spentIn(month);
  const isCurrent = month === monthKey(today);
  const ratio = isCurrent ? Number(today.slice(8)) / Number(lastDayOfMonth(month).slice(8)) : 1;
  const avg = new Map<string, number>();
  for (const m of prev) for (const [k, v] of spentIn(m)) avg.set(k, (avg.get(k) ?? 0) + v / prev.length);
  return [...current.entries()]
    .filter(([, v]) => v > 0)
    .map(([categoryId, spent]) => {
      const usual = avg.get(categoryId);
      // charges fixes (payées en une fois) : comparées au mois entier ; avant le 10, trop tôt pour juger le reste
      const fixed = FIXED_CATS.has(categoryId);
      const tooEarly = isCurrent && !fixed && Number(today.slice(8)) < 10;
      const expected = usual != null && !tooEarly ? usual * (fixed ? 1 : ratio) : null;
      const r = expected ? spent / expected : null;
      const level: 'good' | 'warn' | 'bad' | 'none' = r == null ? 'none' : r <= 1.05 ? 'good' : r <= 1.3 ? 'warn' : 'bad';
      return { categoryId, spent, usual: usual ?? null, level };
    })
    .sort((a, b) => b.spent - a.spent);
}
