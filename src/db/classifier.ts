import { classifyAll } from '../core/classify';
import type { Transaction } from '../core/types';
import { db, getSetting, setSetting, SETTINGS } from './db';

/** À augmenter quand les règles par défaut ou le classeur changent : tout est reclassé au démarrage. */
export const CLASSIFIER_VERSION = 3;

/** Reclasse toutes les opérations (sauf tes choix manuels). Renvoie le nombre de changements. */
export async function reclassifyAll(): Promise<number> {
  const [all, rules, holder] = await Promise.all([db.transactions.toArray(), db.rules.toArray(), getSetting<string>(SETTINGS.holderName)]);
  const changed = classifyAll(all, rules, holder);
  if (changed.length) await db.transactions.bulkPut(changed);
  await setSetting(SETTINGS.classifierVersion, CLASSIFIER_VERSION);
  return changed.length;
}

/** Au démarrage : reclasse si le classeur a évolué depuis la dernière fois. */
export async function ensureClassified() {
  const v = (await getSetting<number>(SETTINGS.classifierVersion)) ?? 0;
  if (v < CLASSIFIER_VERSION) await reclassifyAll();
}

/** « Tout est bon » : valide toutes les suppositions (elles deviennent des choix à toi). */
export async function confirmGuesses(ids: string[]) {
  await db.transactions.where('id').anyOf(ids).modify((t: Transaction) => {
    if (t.categorySource === 'auto') t.categorySource = 'manual';
  });
}
