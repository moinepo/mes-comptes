import { addDays, daysBetween, lastDayOfMonth, monthKey, shiftMonth, todayISO } from './dates';
import { affectsBank, type Series } from './recurring';
import type { Balance, Category, Planned, Transaction } from './types';

/**
 * Le coach : projection du solde jour par jour, dans deux scénarios.
 *
 *  PRUDENT  (« sans risque ») : seules les rentrées sûres (au plus petit montant connu),
 *           charges fixes au plus gros montant, dépenses essentielles +20 %.
 *  PROBABLE (« si ce qui est attendu arrive ») : toutes les rentrées attendues, y compris
 *           irrégulières (moyenne mensuelle) et en retard, montants habituels.
 *
 * Ce que tu peux dépenser = le point le plus bas du solde projeté d'ici l'horizon,
 * moins ton coussin de sécurité. Dépenser plus ferait passer ton compte sous le coussin
 * à un moment donné (souvent juste avant une rentrée d'argent).
 *
 * L'horizon : la fin du mois, prolongée jusqu'à la veille de ta première rentrée sûre
 * du mois suivant (pour couvrir les premiers jours du mois sans argent).
 */

export const PRUDENT_FACTOR = 1.2;
/** une dépense non régulière de 150 € ou plus est exceptionnelle : exclue des moyennes journalières */
export const EXCEPTIONAL = 15000;

export interface FlowEvent {
  date: string;
  amount: number;
  label: string;
  seriesId?: string;
  plannedId?: string;
  categoryId?: string | null;
  /** compte dans le scénario prudent */
  sure: boolean;
  /** rentrée attendue qui n'est pas arrivée à la date habituelle */
  late?: boolean;
  /** montant du scénario prudent (sinon `amount`) */
  prudentAmount?: number;
}

export interface Scenario {
  /** solde estimé aujourd'hui */
  today: number;
  /** ce que tu peux dépenser d'ici l'horizon */
  safe: number;
  perDay: number;
  lowest: { date: string; amount: number };
  /** solde projeté à l'horizon (sans dépenses plaisir) */
  end: number;
}

export interface Forecast {
  /** date à laquelle le solde est connu (dernier relevé) */
  dataDate: string;
  staleDays: number;
  knownBalance: number;
  horizon: string;
  rates: { essential: number; discretionary: number; irregularIncome: number; windowDays: number };
  exceptional: Transaction[];
  /** événements entre le dernier relevé et aujourd'hui (supposés arrivés) */
  gapEvents: FlowEvent[];
  gapSpending: { prudent: number; probable: number };
  /** prochains événements (jusqu'à 45 jours) */
  upcoming: FlowEvent[];
  late: FlowEvent[];
  prudent: Scenario;
  probable: Scenario;
  /** ce que tu pourrais dépenser en plus si ce qui est attendu arrive */
  extra: number;
  /** solde de fin de mois si tu continues à dépenser comme d'habitude (scénario probable) */
  paceEndOfMonth: number;
  cushion: number;
  /** tous les événements à venir (120 jours) */
  events: FlowEvent[];
  /** pour simuler un achat à une autre date */
  timeline: { prudent: number[]; probable: number[]; start: string };
  status: 'good' | 'tight' | 'bad';
}

export interface ForecastInput {
  txs: Transaction[];
  cats: Map<string, Category>;
  anchor: Balance | null | undefined;
  series: Series[];
  planned: Planned[];
  ignoredSeries?: string[];
  cushion: number;
  today?: string;
}

const clampDay = (month: string, day: number) => {
  const last = Number(lastDayOfMonth(month).slice(8));
  return `${month}-${String(Math.min(day, last)).padStart(2, '0')}`;
};

/** Solde connu à la date du dernier relevé (+ saisies carte en attente). */
export function knownBalance(anchor: Balance, txs: Transaction[]): { amount: number; date: string } {
  let amount = anchor.amount;
  let date = anchor.date;
  for (const t of txs) {
    if (t.source === 'import' && t.date > anchor.date) {
      amount += t.amount;
      if (t.date > date) date = t.date;
    } else if (t.source === 'manual' && t.status === 'pending' && affectsBank(t)) amount += t.amount;
  }
  return { amount, date };
}

/** Moyennes journalières des dépenses courantes (hors charges fixes et dépenses exceptionnelles). */
export function dailyRates(txs: Transaction[], cats: Map<string, Category>, series: Series[], dataDate: string) {
  const inSeries = new Set(series.filter((s) => s.cadence === 'monthly').flatMap((s) => s.txIds));
  const imported = txs.filter((t) => t.source === 'import');
  const first = imported.reduce((m, t) => (t.date < m ? t.date : m), dataDate);
  const start = daysBetween(first, dataDate) > 89 ? addDays(dataDate, -89) : first;
  const windowDays = Math.max(7, daysBetween(start, dataDate) + 1);
  let essential = 0;
  let discretionary = 0;
  const exceptional: Transaction[] = [];
  for (const t of imported) {
    if (t.date < start || t.date > dataDate || inSeries.has(t.id)) continue;
    const cat = t.categoryId ? cats.get(t.categoryId) : undefined;
    if (cat?.kind === 'income' || (cat?.kind === 'transfer' && cat.id !== 'retraits')) continue;
    if (t.amount <= -EXCEPTIONAL) {
      exceptional.push(t);
      continue;
    }
    if (cat?.essential) essential -= t.amount;
    else discretionary -= t.amount;
  }
  return {
    essential: Math.max(0, essential / windowDays),
    discretionary: Math.max(0, discretionary / windowDays),
    windowDays,
    exceptional,
  };
}

/** Rentrées et charges attendues après le dernier relevé, jusqu'à `until`. */
export function expectedEvents(input: ForecastInput, dataDate: string, until: string): FlowEvent[] {
  const { txs, series, planned } = input;
  const ignored = new Set(input.ignoredSeries ?? []);
  const overrides = new Map(planned.filter((p) => p.seriesId).map((p) => [p.seriesId!, p]));
  const events: FlowEvent[] = [];
  const firstMonth = shiftMonth(monthKey(dataDate), -1);
  const lastMonth = monthKey(until);

  for (const s0 of series) {
    const o = overrides.get(s0.id);
    // une rentrée irrégulière que tu as confirmée (« environ X € par mois ») devient mensuelle
    if (ignored.has(s0.id) || (s0.cadence !== 'monthly' && !o)) continue;
    const s = o ? { ...s0, amount: o.amount, prudentAmount: o.amount, day: o.day ?? s0.day, sure: o.sure } : s0;
    const own = txs.filter((t) => s.txIds.includes(t.id));
    for (let m = firstMonth; m <= lastMonth; m = shiftMonth(m, 1)) {
      const date = clampDay(m, s.day);
      let amount = s.amount;
      if (s0.cadence === 'monthly') {
        if (own.some((t) => Math.abs(daysBetween(t.date, date)) <= 12)) continue;
      } else {
        // versée en plusieurs fois : on n'attend que ce qui manque sur le mois
        const got = own.filter((t) => monthKey(t.date) === m).reduce((a, t) => a + t.amount, 0);
        if (Math.abs(got) >= Math.abs(s.amount) * 0.8) continue;
        amount = s.amount - got;
      }
      if (date <= dataDate) {
        // date passée selon le relevé et rien reçu : en retard (si c'est une rentrée récente)
        if (s.kind === 'income' && daysBetween(date, dataDate) >= 3 && daysBetween(date, dataDate) <= 35) {
          events.push({ date: addDays(dataDate, 1), amount, label: s.label, seriesId: s.id, categoryId: s.categoryId, sure: false, late: true });
        }
        continue;
      }
      if (date > until) continue;
      events.push({ date, amount, prudentAmount: s0.cadence === 'monthly' ? s.prudentAmount : amount, label: s.label, seriesId: s.id, categoryId: s.categoryId, sure: s.sure });
    }
  }

  for (const p of planned) {
    if (p.seriesId || !p.amount) continue;
    const dates: string[] = [];
    if (p.frequency === 'once' && p.date) dates.push(p.date);
    if (p.frequency === 'monthly' && p.day) for (let m = firstMonth; m <= lastMonth; m = shiftMonth(m, 1)) dates.push(clampDay(m, p.day));
    for (const date of dates) {
      if (date <= dataDate || date > until) continue;
      // déjà passée dans un relevé ? (même sens, montant à ±10 %, à ±7 jours)
      const seen = txs.some((t) => t.source === 'import' && Math.sign(t.amount) === Math.sign(p.amount) && Math.abs(t.amount - p.amount) <= Math.abs(p.amount) * 0.1 && Math.abs(daysBetween(t.date, date)) <= 7);
      if (!seen) events.push({ date, amount: p.amount, label: p.label, plannedId: p.id, categoryId: p.categoryId, sure: p.sure || p.amount < 0 });
    }
  }
  return events.sort((a, b) => a.date.localeCompare(b.date));
}

/** Fin de période : fin du mois de `t`, prolongée jusqu'à la veille de la 1re rentrée sûre du mois suivant (max +20 j). */
export function horizonFor(t: string, events: FlowEvent[]): string {
  const eom = lastDayOfMonth(monthKey(t));
  const next = events.find((e) => e.sure && e.amount > 0 && e.date > eom && e.date <= addDays(eom, 20));
  return next ? addDays(next.date, -1) : eom;
}

export function buildForecast(input: ForecastInput): Forecast | null {
  if (!input.anchor) return null;
  const today = input.today ?? todayISO();
  const { cats, cushion } = input;
  const known = knownBalance(input.anchor, input.txs);
  const dataDate = known.date > today ? today : known.date;
  const staleDays = Math.max(0, daysBetween(dataDate, today));
  const r = dailyRates(input.txs, cats, input.series, dataDate);
  const irregularIncome = input.series.filter((s) => s.cadence === 'irregular' && !(input.ignoredSeries ?? []).includes(s.id) && !input.planned.some((p) => p.seriesId === s.id)).reduce((a, s) => a + s.monthlyAverage, 0) / 30.44;

  const SPAN = 120;
  const events = expectedEvents(input, dataDate, addDays(today, SPAN));
  // une rentrée en retard est supposée arriver demain (scénario probable seulement)
  const lateNow = events.filter((e) => e.late).map((e) => ({ ...e, date: e.date > today ? e.date : addDays(today, 1) }));
  const gapEvents = events.filter((e) => !e.late && e.date <= today);
  const future = [...events.filter((e) => !e.late && e.date > today), ...lateNow].sort((a, b) => a.date.localeCompare(b.date));

  // ----- du dernier relevé à aujourd'hui : on estime ce qui s'est passé -----
  const manualGap = input.txs.filter((t) => t.source === 'manual' && t.status === 'pending' && affectsBank(t) && t.amount < 0).reduce((a, t) => a - t.amount, 0);
  const usual = (r.essential + r.discretionary) * staleDays;
  const gapSpending = {
    probable: Math.max(0, usual - manualGap),
    prudent: Math.max(0, usual * PRUDENT_FACTOR - manualGap),
  };
  const gapIn = (prudent: boolean) => gapEvents.filter((e) => !prudent || e.sure).reduce((a, e) => a + (prudent ? e.prudentAmount ?? e.amount : e.amount), 0);
  const todayProbable = Math.round(known.amount + gapIn(false) + irregularIncome * staleDays - gapSpending.probable);
  const todayPrudent = Math.round(known.amount + gapIn(true) - gapSpending.prudent);

  // ----- projection jour par jour, d'aujourd'hui à +120 jours -----
  const project = (prudent: boolean, start: number) => {
    const out: number[] = [];
    let bal = start;
    for (let i = 0; i <= SPAN; i++) {
      const d = addDays(today, i);
      if (i > 0) {
        bal -= r.essential * (prudent ? PRUDENT_FACTOR : 1);
        if (!prudent) bal += irregularIncome;
      }
      for (const e of future) {
        if (e.date !== d) continue;
        // prudent : une rentrée incertaine ou en retard ne compte pas, une charge compte toujours
        if (prudent && e.amount > 0 && (!e.sure || e.late)) continue;
        bal += prudent ? e.prudentAmount ?? e.amount : e.amount;
      }
      out.push(Math.round(bal));
    }
    return out;
  };
  const tlPrudent = project(true, todayPrudent);
  const tlProbable = project(false, todayProbable);
  const horizon = horizonFor(today, future);
  const hIdx = daysBetween(today, horizon);

  const scenario = (tl: number[], todayBal: number): Scenario => {
    let low = 0;
    for (let i = 0; i <= hIdx; i++) if (tl[i] < tl[low]) low = i;
    const safe = Math.max(0, tl[low] - cushion);
    return { today: todayBal, safe, perDay: Math.floor(safe / (hIdx + 1)), lowest: { date: addDays(today, low), amount: tl[low] }, end: tl[hIdx] };
  };
  const prudent = scenario(tlPrudent, todayPrudent);
  const probable = scenario(tlProbable, todayProbable);

  // au rythme habituel (dépenses plaisir comprises), fin du mois
  const eomIdx = daysBetween(today, lastDayOfMonth(monthKey(today)));
  const paceEndOfMonth = Math.round(tlProbable[eomIdx] - r.discretionary * eomIdx);

  const status: Forecast['status'] = prudent.safe > 0 && prudent.perDay >= r.discretionary * 0.8 ? 'good' : probable.safe > 0 ? 'tight' : 'bad';

  return {
    dataDate,
    staleDays,
    knownBalance: known.amount,
    horizon,
    rates: { essential: Math.round(r.essential), discretionary: Math.round(r.discretionary), irregularIncome: Math.round(irregularIncome), windowDays: r.windowDays },
    exceptional: r.exceptional,
    gapEvents,
    gapSpending: { prudent: Math.round(gapSpending.prudent), probable: Math.round(gapSpending.probable) },
    upcoming: future.filter((e) => e.date <= addDays(today, 45)),
    late: lateNow,
    prudent,
    probable,
    extra: Math.max(0, probable.safe - prudent.safe),
    paceEndOfMonth,
    cushion,
    events: future,
    timeline: { prudent: tlPrudent, probable: tlProbable, start: today },
    status,
  };
}

// ---------------------------------------------------------------------------
// « Puis-je acheter ? »

export interface Verdict {
  answer: 'yes' | 'tight' | 'maybe' | 'no';
  price: number;
  /** reste à dépenser après l'achat (prudent) et par jour */
  leftPrudent: number;
  leftPerDay: number;
  leftProbable: number;
  /** date la plus basse du compte et son montant si tu achètes */
  lowest: { date: string; amount: number };
  /** première date à laquelle l'achat passe sans risque */
  safeFrom: string | null;
  /** première date à laquelle l'achat passe si ce qui est attendu arrive */
  probableFrom: string | null;
  /** jours de dépenses plaisir habituelles que ça représente */
  daysOfFun: number | null;
  /** rentrées dont dépend un « peut-être » */
  dependsOn: string[];
}

/** Acheter `price` au jour i passe-t-il dans ce scénario ? (le solde reste ≥ coussin jusqu'à l'horizon) */
function fits(f: Forecast, tl: number[], i: number, price: number, events: FlowEvent[]): boolean {
  const day = addDays(f.timeline.start, i);
  const h = Math.min(tl.length - 1, daysBetween(f.timeline.start, horizonFor(day, events)));
  for (let d = i; d <= h; d++) if (tl[d] - price < f.cushion) return false;
  return true;
}

export function canIBuy(f: Forecast, price: number): Verdict {
  const leftPrudent = f.prudent.safe - price;
  const leftProbable = f.probable.safe - price;
  const hDays = daysBetween(f.timeline.start, f.horizon) + 1;
  const events = f.events;
  let safeFrom: string | null = null;
  let probableFrom: string | null = null;
  for (let i = 0; i < f.timeline.prudent.length - 31; i++) {
    if (!safeFrom && fits(f, f.timeline.prudent, i, price, events)) safeFrom = addDays(f.timeline.start, i);
    if (!probableFrom && fits(f, f.timeline.probable, i, price, events)) probableFrom = addDays(f.timeline.start, i);
    if (safeFrom && probableFrom) break;
  }
  const answer: Verdict['answer'] =
    leftPrudent >= 0 ? (price <= f.prudent.safe * 0.5 ? 'yes' : 'tight') : leftProbable >= 0 ? 'maybe' : 'no';
  const dependsOn = [
    ...f.events.filter((e) => e.amount > 0 && (!e.sure || e.late) && e.date <= f.horizon).map((e) => e.label),
    ...(f.rates.irregularIncome > 0 ? ['tes rentrées irrégulières habituelles'] : []),
  ];
  return {
    answer,
    price,
    leftPrudent,
    leftPerDay: Math.floor(Math.max(0, leftPrudent) / hDays),
    leftProbable,
    lowest: { date: f.prudent.lowest.date, amount: f.prudent.lowest.amount - price },
    safeFrom,
    probableFrom,
    daysOfFun: f.rates.discretionary > 0 ? Math.round(price / f.rates.discretionary) : null,
    dependsOn: [...new Set(dependsOn)],
  };
}
