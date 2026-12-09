import { categorize, findRule, sortRules } from './categorize';
import { cleanLabel } from './labels';
import { normalize } from './text';
import type { Rule, Transaction } from './types';

/**
 * Classement automatique complet : chaque opération reçoit une catégorie,
 * sans rien te demander. Par ordre de confiance :
 *  1. ton choix manuel (jamais modifié)
 *  2. tes règles apprises
 *  3. virement vers toi-même → Épargne
 *  4. marchands et mots-clés connus (≈ 500 règles)
 *  5. virements entre particuliers : rentrée régulière → Revenus, petit virement reçu → Remboursements, envoyé → Amis & famille
 *  6. ressemblance avec ce que tu as déjà classé (apprentissage)
 *  7. à défaut : Divers (dépense) ou Remboursements/Revenus (rentrée)
 * Les étapes 1 à 4 sont « sûres » (categorySource 'rule'/'manual') ; 5 à 7 sont des suppositions ('auto').
 */
export interface ClassifyContext {
  userRules: Rule[];
  defaultRules: Rule[];
  holderTokens: string[];
  /** nombre d'occurrences par série (sens + marchand), pour reconnaître une rentrée régulière */
  seriesCount: Map<string, number>;
  model: TokenModel;
}

const ORG_WORDS = /\b(ASSOCIATION|ASSO|CLUB|FEDERATION|SARL|SAS|SASU|EURL|SOCIETE|STE|LTD|SA|SCI|MAIRIE|ECOLE|UNIVERSITE|CROUS|CAF|BOURSE|DDFIP|DRFIP|TRESOR|URSSAF|CPAM|BANQUE|ASSURANCE)\b/;

export function seriesKey(t: Pick<Transaction, 'amount' | 'key'>) {
  return `${t.amount >= 0 ? '+' : '-'}|${t.key}`;
}

interface Transfer {
  direction: 'in' | 'out';
  name: string;
}

/** "Virement de Dupont Sylvie" / "Wero à Lucas M" → particulier, sens, nom. */
export function personTransfer(t: Pick<Transaction, 'rawLabel' | 'amount'>): Transfer | null {
  const label = cleanLabel(t.rawLabel).label;
  const m = label.match(/^(Virement|Wero) (de|à) (.+)$/);
  if (!m) return null;
  if (ORG_WORDS.test(normalize(m[3]))) return null;
  return { direction: m[2] === 'de' ? 'in' : 'out', name: m[3] };
}

export function holderTokens(holder?: string | null): string[] {
  return normalize(holder ?? '')
    .replace(/^(MR|MME|MLLE|M|MONSIEUR|MADAME)\s+/, '')
    .split(' ')
    .filter((w) => w.length >= 2);
}

export function isSelfTransfer(t: Pick<Transaction, 'rawLabel' | 'amount'>, holder: string[]): boolean {
  if (holder.length < 2) return false;
  const label = cleanLabel(t.rawLabel).label;
  const m = label.match(/^(Virement|Wero) (de|à) (.+)$/);
  if (!m) return false;
  const words = new Set(normalize(m[3]).split(' '));
  return holder.every((w) => words.has(w));
}

// ---------- apprentissage par ressemblance (bayésien naïf sur les mots) ----------

const STOP = new Set(['ACHAT', 'CB', 'CARTE', 'NUMERO', 'NO', 'EUR', 'VIREMENT', 'VIR', 'INSTANTANE', 'DE', 'DU', 'DES', 'LA', 'LE', 'LES', 'AU', 'AUX', 'POUR', 'PAR', 'SEPA', 'PRLV', 'PRELEVEMENT', 'REF', 'REFERENCE', 'ET', 'EN', 'SUR', 'PAIEMENT', 'FACTURE', 'SUMUP', 'SQ', 'ZETTLE']);

export function tokens(t: Pick<Transaction, 'rawLabel' | 'label'>): string[] {
  const text = normalize(`${t.label} ${t.rawLabel.split('\n')[0]}`).replace(/[^A-Z ]/g, ' ');
  const out = new Set<string>();
  for (const w of text.split(' ')) {
    if (w.length < 3 || STOP.has(w)) continue;
    out.add(w);
    if (w.length > 6) out.add(`${w.slice(0, 5)}*`); // généralise BOULANGERIE / BOULANGER
  }
  return [...out];
}

export interface TokenModel {
  counts: Map<string, Map<string, number>>; // mot → catégorie → nombre
  docs: Map<string, number>; // catégorie → nombre d'opérations
  total: number;
}

export function trainModel(examples: Transaction[]): TokenModel {
  const model: TokenModel = { counts: new Map(), docs: new Map(), total: 0 };
  for (const t of examples) {
    if (!t.categoryId) continue;
    model.total++;
    model.docs.set(t.categoryId, (model.docs.get(t.categoryId) ?? 0) + 1);
    for (const w of tokens(t)) {
      const m = model.counts.get(w) ?? new Map<string, number>();
      m.set(t.categoryId, (m.get(t.categoryId) ?? 0) + 1);
      model.counts.set(w, m);
    }
  }
  return model;
}

/** Renvoie la catégorie la plus probable si elle est nettement devant (≥ 75 %). */
export function predict(model: TokenModel, t: Pick<Transaction, 'rawLabel' | 'label'>): { categoryId: string; p: number } | null {
  const seen = tokens(t).filter((w) => model.counts.has(w));
  if (!seen.length || model.total < 3) return null;
  const cats = [...model.docs.keys()];
  const scores = cats.map((c) => {
    const nc = model.docs.get(c)!;
    let s = Math.log(nc / model.total);
    for (const w of seen) s += Math.log(((model.counts.get(w)!.get(c) ?? 0) + 0.1) / (nc + 0.2));
    return s;
  });
  const max = Math.max(...scores);
  const exp = scores.map((s) => Math.exp(s - max));
  const sum = exp.reduce((a, b) => a + b, 0);
  const best = exp.indexOf(Math.max(...exp));
  const p = exp[best] / sum;
  return p >= 0.75 ? { categoryId: cats[best], p } : null;
}

// ---------- contexte et classement ----------

export function buildContext(all: Transaction[], rules: Rule[], holder?: string | null): ClassifyContext {
  const seriesCount = new Map<string, number>();
  for (const t of all) seriesCount.set(seriesKey(t), (seriesCount.get(seriesKey(t)) ?? 0) + 1);
  return {
    userRules: sortRules(rules.filter((r) => r.origin === 'user')),
    defaultRules: sortRules(rules.filter((r) => r.origin === 'default')),
    holderTokens: holderTokens(holder),
    seriesCount,
    model: trainModel(all.filter((t) => t.categorySource === 'manual')),
  };
}

export function classifyOne<T extends Transaction>(t: T, ctx: ClassifyContext): T {
  if (t.categorySource === 'manual') return t;
  const set = (categoryId: string, source: 'rule' | 'auto', label?: string): T => ({ ...t, categoryId, categorySource: source, label: label ?? t.label });

  const userRule = findRule(t, ctx.userRules);
  if (userRule) return set(userRule.categoryId, 'rule', userRule.rename || undefined);

  if (isSelfTransfer(t, ctx.holderTokens)) return set('epargne', 'rule', t.amount < 0 ? 'Virement vers mon épargne' : 'Virement depuis mon épargne');

  const transfer = personTransfer(t);
  if (!transfer) {
    const viaDefault = categorize({ ...t, categorySource: 'none' as const }, ctx.defaultRules);
    if (viaDefault.categoryId) return set(viaDefault.categoryId, 'rule', viaDefault.label);
  }

  const learned = predict(ctx.model, t);
  if (learned) return set(learned.categoryId, 'auto');

  if (transfer) {
    if (transfer.direction === 'out') return set('amis', 'auto');
    // argent reçu d'une personne : un gros montant, ou des virements réguliers d'au moins 50 € (ex. parents) = revenu ;
    // un petit montant (ex. un ami qui rembourse sa part du resto) = remboursement
    const regular = (ctx.seriesCount.get(seriesKey(t)) ?? 0) >= 2;
    return set(t.amount >= 10000 || (regular && t.amount >= 5000) ? 'revenus' : 'remboursements', 'auto');
  }
  if (/^(PRELEVEMENT|PRLV)/.test(normalize(t.rawLabel))) return set('abonnements', 'auto');
  if (t.amount > 0) return set(t.amount >= 10000 ? 'revenus' : 'remboursements', 'auto');
  return set('divers', 'auto');
}

/** Reclasse tout ; renvoie uniquement les opérations modifiées. */
export function classifyAll(all: Transaction[], rules: Rule[], holder?: string | null): Transaction[] {
  const ctx = buildContext(all, rules, holder);
  const changed: Transaction[] = [];
  for (const t of all) {
    const n = classifyOne(t, ctx);
    if (n.categoryId !== t.categoryId || n.categorySource !== t.categorySource || n.label !== t.label) changed.push(n);
  }
  return changed;
}
