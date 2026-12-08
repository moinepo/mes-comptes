import Dexie, { type Table } from 'dexie';
import { DEFAULT_CATEGORIES, DEFAULT_RULES } from '../core/defaults';
import type { Category, ImportProfile, ImportRecord, Rule, Transaction } from '../core/types';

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
} as const;
