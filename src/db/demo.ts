import { analyzeCsv, applyMapping, decodeBytes } from '../core/csv';
import { db, setSetting, SETTINGS } from './db';
import { importStatement } from './importer';

/** Charge le relevé d'exemple (fausses données) pour découvrir l'appli. */
export async function loadDemo(url: string) {
  const res = await fetch(url);
  const text = decodeBytes(new Uint8Array(await res.arrayBuffer()));
  const a = analyzeCsv(text);
  await importStatement(applyMapping(a, a.guess), 'releve-exemple.csv');
  await setSetting(SETTINGS.demo, true);
}

export async function clearDemo() {
  await db.transaction('rw', db.transactions, db.imports, db.settings, async () => {
    await db.transactions.clear();
    await db.imports.clear();
    await db.settings.bulkDelete([SETTINGS.balance, SETTINGS.demo, SETTINGS.lastImportAt]);
  });
}
