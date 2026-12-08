import { db, setSetting, SETTINGS } from './db';

export const BACKUP_APP = 'mes-comptes';
export const BACKUP_VERSION = 1;

const TABLES = ['transactions', 'categories', 'rules', 'importProfiles', 'imports', 'settings'] as const;

export interface Backup {
  app: typeof BACKUP_APP;
  version: number;
  exportedAt: string;
  data: Record<(typeof TABLES)[number], unknown[]>;
}

export async function exportBackup(): Promise<Backup> {
  const data = {} as Backup['data'];
  for (const t of TABLES) data[t] = await db.table(t).toArray();
  return { app: BACKUP_APP, version: BACKUP_VERSION, exportedAt: new Date().toISOString(), data };
}

export function backupFileName(d = new Date()) {
  const p = (n: number) => String(n).padStart(2, '0');
  return `mes-comptes-sauvegarde-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}.json`;
}

export function validateBackup(json: unknown): Backup {
  const b = json as Backup;
  if (!b || b.app !== BACKUP_APP || typeof b.version !== 'number' || !b.data)
    throw new Error("Ce fichier n'est pas une sauvegarde Mes Comptes.");
  if (b.version > BACKUP_VERSION) throw new Error("Cette sauvegarde vient d'une version plus récente de l'appli. Mets l'appli à jour d'abord.");
  for (const t of TABLES) if (!Array.isArray(b.data[t])) throw new Error(`Sauvegarde incomplète (${t} manquant).`);
  return b;
}

/** Remplace toutes les données par celles de la sauvegarde. */
export async function restoreBackup(b: Backup) {
  await db.transaction('rw', TABLES.map((t) => db.table(t)), async () => {
    for (const t of TABLES) {
      await db.table(t).clear();
      await db.table(t).bulkAdd(b.data[t]);
    }
  });
}

export async function markBackupDone() {
  await setSetting(SETTINGS.lastBackupAt, Date.now());
}

/** Efface tout et revient à l'état de premier lancement. */
export async function wipeAll() {
  await db.delete();
  await db.open();
}
