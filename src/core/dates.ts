import type { DateOrder } from './types';

const pad = (n: number) => String(n).padStart(2, '0');

export function toISO(y: number, m: number, d: number): string | null {
  if (y < 100) y += 2000;
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCMonth() !== m - 1) return null;
  return `${y}-${pad(m)}-${pad(d)}`;
}

/** Découpe une date en 3 nombres ("12/11/2026", "2026-11-12", "12.11.26", "12112026") */
function parts(s: string): [number, number, number, boolean] | null {
  const t = s.trim().split(/[ T]/)[0];
  let m = t.match(/^(\d{1,4})[/.\-](\d{1,2})[/.\-](\d{1,4})$/);
  if (m) return [Number(m[1]), Number(m[2]), Number(m[3]), m[1].length === 4];
  m = t.match(/^(\d{4})(\d{2})(\d{2})$/); // 20261112 (OFX)
  if (m) return [Number(m[1]), Number(m[2]), Number(m[3]), true];
  return null;
}

export function parseDate(s: string, order: DateOrder = 'dmy'): string | null {
  const p = parts(s);
  if (!p) return null;
  const [a, b, c, firstIsYear] = p;
  if (firstIsYear || order === 'ymd') return toISO(a, b, c);
  if (order === 'mdy') return toISO(c, a, b);
  return toISO(c, b, a);
}

export function looksLikeDate(s: string): boolean {
  return parts(s) != null;
}

/** Devine l'ordre jour/mois sur une colonne entière (français par défaut). */
export function detectDateOrder(values: string[]): DateOrder {
  let dmy = 0;
  let mdy = 0;
  for (const v of values) {
    const p = parts(v);
    if (!p) continue;
    if (p[3]) return 'ymd';
    if (p[0] > 12) dmy++;
    if (p[1] > 12) mdy++;
  }
  return mdy > 0 && dmy === 0 ? 'mdy' : 'dmy';
}

export function todayISO(now = new Date()): string {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
}

export function daysBetween(a: string, b: string): number {
  const ta = Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8, 10));
  const tb = Date.UTC(+b.slice(0, 4), +b.slice(5, 7) - 1, +b.slice(8, 10));
  return Math.round((tb - ta) / 86400000);
}

export const monthKey = (iso: string) => iso.slice(0, 7);

export function shiftMonth(key: string, delta: number): string {
  const [y, m] = key.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}`;
}

export function lastDayOfMonth(key: string): string {
  const [y, m] = key.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m, 0));
  return `${key}-${pad(dt.getUTCDate())}`;
}

const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const MONTHS_SHORT = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

export function shortMonthFromKey(key: string): string {
  return MONTHS_SHORT[Number(key.slice(5, 7)) - 1];
}

export function monthNameFromKey(key: string, withYear = false): string {
  const [y, m] = key.split('-').map(Number);
  return MONTHS[m - 1] + (withYear ? ` ${y}` : '');
}

export function monthIndexFromName(name: string): number {
  const n = name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  return MONTHS.findIndex((m) => m.normalize('NFD').replace(/[̀-ͯ]/g, '') === n);
}

/** "2026-12-08" → "8 déc." (ou "8 décembre 2026" en long) */
export function formatDay(iso: string, long = false): string {
  const [y, m, d] = iso.split('-').map(Number);
  return long ? `${d} ${MONTHS[m - 1]} ${y}` : `${d} ${MONTHS_SHORT[m - 1]}`;
}

/** Titre de groupe dans la liste : "Aujourd'hui", "Hier", "Lundi 1 décembre" */
export function dayHeading(iso: string, today = todayISO()): string {
  const diff = daysBetween(iso, today);
  if (diff === 0) return "Aujourd'hui";
  if (diff === 1) return 'Hier';
  const [y, m, d] = iso.split('-').map(Number);
  const dow = DAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  const sameYear = today.slice(0, 4) === iso.slice(0, 4);
  return `${dow[0].toUpperCase()}${dow.slice(1)} ${d} ${MONTHS[m - 1]}${sameYear ? '' : ` ${y}`}`;
}

export function relativeDay(iso: string, today = todayISO()): string {
  const diff = daysBetween(iso, today);
  if (diff === 0) return "aujourd'hui";
  if (diff === 1) return 'hier';
  return formatDay(iso);
}

/** "13 janvier" */
export function dayMonth(iso: string): string {
  const [, m, d] = iso.split('-').map(Number);
  return `${d === 1 ? '1er' : d} ${MONTHS[m - 1]}`;
}
