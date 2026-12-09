import { seriesKey } from './classify';
import { daysBetween, monthKey } from './dates';
import { normalize } from './text';
import type { Category, Transaction } from './types';

/**
 * Détection des rentrées et dépenses régulières dans l'historique.
 *  - mensuelle : une fois par mois environ au même jour (CAF, bourse, abonnements…)
 *  - irrégulière : rentrées fréquentes sans date fixe (virements des parents…) → moyenne par mois
 */
export interface Series {
  id: string;
  label: string;
  categoryId: string | null;
  kind: 'income' | 'expense';
  cadence: 'monthly' | 'irregular';
  /** jour habituel du mois (mensuelle) */
  day: number;
  /** montant habituel signé (médiane) ; prudent : la plus petite rentrée / la plus grosse dépense */
  amount: number;
  prudentAmount: number;
  /** irrégulière : moyenne par mois (signée) */
  monthlyAverage: number;
  /** compter dessus dans le calcul « sans risque » */
  sure: boolean;
  occurrences: number;
  lastDate: string;
  txIds: string[];
}

const KNOWN_INCOME = /^(CAF|BOURSE|SALAIRE|APL|FRANCE TRAVAIL|POLE EMPLOI)\b/;
const KNOWN_SUBSCRIPTION = /\b(NETFLIX|SPOTIFY|DEEZER|DISNEY|CANAL|AMAZON PRIME|UBER ONE|FREE MOBILE|FREE|ORANGE|SOSH|SFR|BOUYGUES|BASIC FIT|FITNESS PARK|ICLOUD|APPLE|GOOGLE|YOUTUBE|CHATGPT|OPENAI|CRUNCHYROLL|DAZN|ASSURANCE|MUTUELLE|LOYER|EDF|ENGIE)\b/;

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
};

/** Opérations qui touchent le compte en banque (pas les espèces saisies à la main). */
export const affectsBank = (t: Transaction) => t.payment !== 'cash';

export function detectSeries(txs: Transaction[], cats: Map<string, Category>, dataEnd: string, dataStart: string): Series[] {
  const groups = new Map<string, Transaction[]>();
  for (const t of txs) {
    if (!affectsBank(t) || t.categoryId === 'retraits') continue;
    const k = seriesKey(t);
    const g = groups.get(k) ?? [];
    g.push(t);
    groups.set(k, g);
  }
  const windowMonths = Math.max(1, (daysBetween(dataStart, dataEnd) + 1) / 30.44);
  const out: Series[] = [];

  for (const [id, g] of groups) {
    g.sort((a, b) => a.date.localeCompare(b.date));
    const last = g[g.length - 1];
    if (daysBetween(last.date, dataEnd) > 45) continue; // série arrêtée
    const kind = last.amount > 0 ? 'income' : 'expense';
    const label = last.label;
    const norm = normalize(label);
    const cat = last.categoryId ? cats.get(last.categoryId) : undefined;
    const amounts = g.map((t) => t.amount);
    const med = median(amounts);
    const months = new Set(g.map((t) => monthKey(t.date)));
    const intervals = g.slice(1).map((t, i) => daysBetween(g[i].date, t.date));
    const monthlyPattern = g.length >= 2 && g.length / months.size <= 1.5 && intervals.length > 0 && median(intervals) >= 24 && median(intervals) <= 37;
    const knownIncome = kind === 'income' && KNOWN_INCOME.test(norm);
    const fixedCat = cat?.id === 'abonnements' || cat?.id === 'logement';
    // montant stable : ±25 % pour une charge fixe, ±3 % sinon (des courses au même magasin ne sont pas une charge fixe)
    const tolerance = fixedCat || cat?.kind === 'income' ? 0.25 : 0.03;
    const stableAmount = amounts.every((a) => Math.abs(a - med) <= Math.abs(med) * tolerance);
    // charge fixe reconnue : abonnement connu ET classé comme tel (un achat Apple Store n'est pas un abonnement), prélèvement, ou logement
    const knownCharge = kind === 'expense' && ((fixedCat && KNOWN_SUBSCRIPTION.test(norm)) || /^(PRELEVEMENT|PRLV)/.test(normalize(last.rawLabel)) || cat?.id === 'logement');
    const day = median(g.map((t) => Number(t.date.slice(8))));
    const base = { id, label, categoryId: last.categoryId, kind, day, occurrences: g.length, lastDate: last.date, txIds: g.map((t) => t.id) } as const;

    if ((monthlyPattern && (kind === 'income' || stableAmount || knownCharge)) || ((knownIncome || knownCharge) && g.length / months.size <= 1.5)) {
      out.push({
        ...base,
        cadence: 'monthly',
        amount: med,
        prudentAmount: kind === 'income' ? Math.min(...amounts) : Math.min(...amounts), // dépense : la plus grosse (montant le plus négatif)
        monthlyAverage: med,
        // une rentrée vue plusieurs mois de suite, ou de type connu (CAF, bourse…), est considérée comme sûre
        sure: kind === 'expense' || monthlyPattern || knownIncome,
      });
      continue;
    }
    // rentrées fréquentes sans date fixe (ex. virements de la famille)
    if (kind === 'income' && g.length >= 2 && cat?.kind === 'income') {
      const total = amounts.reduce((a, b) => a + b, 0);
      out.push({ ...base, cadence: 'irregular', amount: med, prudentAmount: 0, monthlyAverage: Math.round(total / windowMonths), sure: false });
    }
  }
  return out.sort((a, b) => (a.kind === b.kind ? a.day - b.day : a.kind === 'income' ? -1 : 1));
}
