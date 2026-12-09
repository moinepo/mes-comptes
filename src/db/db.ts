import Dexie, { type Table } from 'dexie';
import { DEFAULT_CATEGORIES, DEFAULT_RULES } from '../core/defaults';
import type { Category, ImportProfile, ImportRecord, Planned, Rule, Transaction } from '../core/types';

export interface Setting {
  key: string;
  value: unknown;
}

export class MesComptesDB extends Dexie {
  transactions!: Table<Transaction, string>;
  categories!: Table<Category, string>;
  rules!: Table<Rule, string>;
  importProfiles!: Table<ImportProfile, string>;
  imports!: Table<ImportRecord, string>;
  settings!: Table<Setting, string>;
  planned!: Table<Planned, string>;

  constructor(name = 'mes-comptes') {
    super(name);
    this.version(1).stores({
      transactions: 'id, date, categoryId, fingerprint, importId, status, key, source',
      categories: 'id, order',
      rules: 'id, categoryId, origin',
      importProfiles: 'id',
      imports: 'id, importedAt',
      settings: 'key',
    });
    // V2 : prévisions, nouvelles catégories, nouvelles règles par défaut, classement automatique
    this.version(2)
      .stores({ planned: 'id, seriesId' })
      .upgrade(async (tx) => {
        const cats = tx.table('categories');
        const existing = new Map((await cats.toArray()).map((c: Category) => [c.id, c]));
        for (const d of DEFAULT_CATEGORIES) {
          const c = existing.get(d.id);
          if (!c) await cats.add(d);
          else if (c.essential === undefined && d.essential) await cats.update(d.id, { essential: true });
        }
        await tx.table('rules').where('origin').equals('default').delete();
        await tx.table('rules').bulkPut(DEFAULT_RULES);
        await tx.table('settings').put({ key: 'classifierVersion', value: 0 });
      });
    this.on('populate', (tx) => {
      tx.table('categories').bulkAdd(DEFAULT_CATEGORIES);
      tx.table('rules').bulkAdd(DEFAULT_RULES);
    });
  }
}

export let db = new MesComptesDB();

/** Pour les tests : base neuve isolée. */
export function useTestDb(name: string) {
  db = new MesComptesDB(name);
  return db;
}

export async function getSetting<T>(key: string): Promise<T | undefined> {
  return (await db.settings.get(key))?.value as T | undefined;
}

export async function setSetting(key: string, value: unknown) {
  await db.settings.put({ key, value });
}

export const SETTINGS = {
  balance: 'balance',
  onboarded: 'onboarded',
  theme: 'theme',
  lastBackupAt: 'lastBackupAt',
  lastImportAt: 'lastImportAt',
  demo: 'demo',
  cushion: 'cushion',
  holderName: 'holderName',
  ignoredSeries: 'ignoredSeries',
  classifierVersion: 'classifierVersion',
  tutorialDone: 'tutorialDone',
  incomeQuestions: 'incomeQuestions',
} as const;

/** Coussin de sécurité par défaut : 50 € */
export const DEFAULT_CUSHION = 5000;
