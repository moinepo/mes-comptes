/** Montants : toujours en centimes entiers (-2347 = −23,47 €). Dates : 'YYYY-MM-DD'. */

export type CategoryKind = 'expense' | 'income' | 'transfer';

export interface Category {
  id: string;
  name: string;
  icon: string; // nom d'icône (voir ui/icons.ts)
  color: string; // couleur vive (graphiques, pastilles)
  kind: CategoryKind;
  order: number;
  budget?: number | null; // centimes / mois (réservé)
  archived?: boolean;
  /** dépense indispensable (courses, transport…) : le coach la réserve avant de te dire ce que tu peux dépenser */
  essential?: boolean;
}

export type RuleSign = 'any' | 'debit' | 'credit';

export interface Rule {
  id: string;
  pattern: string; // texte normalisé (majuscules, sans accents)
  categoryId: string;
  sign: RuleSign;
  /** libellé propre à afficher quand la règle s'applique (optionnel) */
  rename?: string;
  /** 'user' = créée par toi (prioritaire), 'default' = fournie par l'appli */
  origin: 'user' | 'default';
  createdAt: number;
  hits?: number;
}

export type TxSource = 'import' | 'manual';
/**
 * D'où vient la catégorie :
 *  - 'manual' : choisie par toi (jamais modifiée par l'appli)
 *  - 'rule'   : règle sûre (marchand connu, mot-clé, règle apprise)
 *  - 'auto'   : meilleure supposition de l'appli (classée quand même, vérifiable)
 *  - 'none'   : pas encore classée (transitoire)
 */
export type CategorySource = 'rule' | 'manual' | 'auto' | 'none';

export interface Transaction {
  id: string;
  date: string;
  amount: number;
  rawLabel: string;
  label: string;
  /** clé du marchand, sert aux règles apprises et aux regroupements */
  key: string;
  categoryId: string | null;
  categorySource: CategorySource;
  source: TxSource;
  /** saisie manuelle : 'card' = attend le relevé ; 'cash' = espèces, jamais sur le relevé */
  payment?: 'card' | 'cash';
  /** 'pending' = saisie manuelle carte pas encore retrouvée dans un relevé */
  status: 'cleared' | 'pending';
  importId?: string;
  fingerprint?: string;
  note?: string;
  /** saisie manuelle fusionnée avec cette ligne du relevé (restaurée si on annule l'import) */
  reconciledManual?: Transaction;
  createdAt: number;
}

export interface ParsedTx {
  date: string;
  amount: number;
  rawLabel: string;
}

export interface Balance {
  amount: number;
  date: string;
}

export type StatementFormat = 'csv' | 'ofx' | 'pdf-lbp';

export interface ParsedStatement {
  format: StatementFormat;
  transactions: ParsedTx[];
  balance?: Balance;
  bank?: string;
  /** titulaire du compte (lu dans le PDF) : sert à reconnaître tes virements vers toi-même */
  holder?: string;
  /** lignes ignorées car illisibles */
  skipped: number;
}

export interface ImportRecord {
  id: string;
  fileName: string;
  format: StatementFormat;
  importedAt: number;
  added: number;
  duplicates: number;
  reconciled: number;
  periodStart?: string;
  periodEnd?: string;
  /** solde lu dans ce relevé, et solde de référence d'avant (pour pouvoir annuler) */
  balance?: Balance;
  prevBalance?: Balance | null;
}

export interface CsvMapping {
  date: number;
  label: number[];
  amount?: number;
  debit?: number;
  credit?: number;
  dateOrder: DateOrder;
}

export type DateOrder = 'dmy' | 'ymd' | 'mdy';

export interface ImportProfile {
  id: string; // = signature des en-têtes
  name: string;
  delimiter: string;
  mapping: CsvMapping;
  updatedAt: number;
}

/** Rentrée ou dépense prévue, ajoutée ou ajustée par toi. */
export interface Planned {
  id: string;
  label: string;
  amount: number; // centimes, signé (+ revenu, − dépense)
  /** 'monthly' : chaque mois au jour `day` ; 'once' : une seule fois à `date` */
  frequency: 'monthly' | 'once';
  day?: number;
  date?: string;
  /** compter dessus dans le calcul « sans risque » */
  sure: boolean;
  categoryId?: string | null;
  /** clé de la série détectée que cette prévision remplace (ajustement) */
  seriesId?: string;
}
