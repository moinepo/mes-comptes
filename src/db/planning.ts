import type { Series } from '../core/recurring';
import { uid } from '../core/text';
import type { Planned } from '../core/types';
import { db, getSetting, setSetting, SETTINGS } from './db';

export async function savePlanned(p: Omit<Planned, 'id'> & { id?: string }) {
  await db.planned.put({ ...p, id: p.id ?? uid() });
}

export async function deletePlanned(id: string) {
  await db.planned.delete(id);
}

/** « Oui, je peux compter dessus » : la rentrée devient sûre, avec le montant et le jour indiqués. */
export async function trustSeries(s: Series, amount: number, day: number) {
  const existing = await db.planned.where('seriesId').equals(s.id).first();
  await savePlanned({ id: existing?.id, label: s.label, amount, frequency: 'monthly', day, sure: true, categoryId: s.categoryId, seriesId: s.id });
  await markAsked(s.id);
}

/** Revenir au calcul automatique pour une série (supprime la modification). */
export async function resetSeries(seriesId: string) {
  await db.planned.where('seriesId').equals(seriesId).delete();
}

export async function markAsked(seriesId: string) {
  const asked = (await getSetting<string[]>(SETTINGS.incomeQuestions)) ?? [];
  if (!asked.includes(seriesId)) await setSetting(SETTINGS.incomeQuestions, [...asked, seriesId]);
}

export async function setIgnored(seriesId: string, ignore: boolean) {
  const cur = (await getSetting<string[]>(SETTINGS.ignoredSeries)) ?? [];
  await setSetting(SETTINGS.ignoredSeries, ignore ? [...new Set([...cur, seriesId])] : cur.filter((x) => x !== seriesId));
}
