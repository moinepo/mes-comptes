import { analyzeCsv, applyMapping, decodeBytes } from '../core/csv';
import { addDays, daysBetween, todayISO } from '../core/dates';
import type { ParsedStatement } from '../core/types';
import { db, setSetting, SETTINGS } from './db';
import { importStatement } from './importer';

/** Charge le relevé d'exemple (fausses données) pour découvrir l'appli. */
export async function loadDemo(url: string) {
  const res = await fetch(url);
  const text = decodeBytes(new Uint8Array(await res.arrayBuffer()));
  const a = analyzeCsv(text);
  await importStatement(shiftToYesterday(applyMapping(a, a.guess)), 'releve-exemple.csv');
  await setSetting(SETTINGS.demo, true);
}

export async function clearDemo() {
  await db.transaction('rw', db.transactions, db.imports, db.settings, async () => {
    await db.transactions.clear();
    await db.imports.clear();
    await db.settings.bulkDelete([SETTINGS.balance, SETTINGS.demo, SETTINGS.lastImportAt]);
  });
}

/** Décale les dates de l'exemple pour qu'il se termine hier (les prévisions restent parlantes). */
export function shiftToYesterday(st: ParsedStatement, today = todayISO()): ParsedStatement {
  const last = st.balance?.date ?? st.transactions.reduce((m, t) => (t.date > m ? t.date : m), '0000');
  const shift = daysBetween(last, addDays(today, -1));
  if (!shift) return st;
  return {
    ...st,
    transactions: st.transactions.map((t) => ({ ...t, date: addDays(t.date, shift) })),
    balance: st.balance && { ...st.balance, date: addDays(st.balance.date, shift) },
  };
}
