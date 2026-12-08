import Papa from 'papaparse';
import { detectDateOrder, looksLikeDate, parseDate, toISO } from './dates';
import { parseAmount } from './money';
import { normalize } from './text';
import type { Balance, CsvMapping, ParsedStatement, ParsedTx } from './types';

/** Décode un fichier : UTF-8 si valide, sinon Windows-1252 (cas de La Banque Postale). */
export function decodeBytes(bytes: Uint8Array): string {
  let text: string;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    text = new TextDecoder('windows-1252').decode(bytes);
  }
  return text.replace(/^﻿/, '');
}

export interface CsvAnalysis {
  delimiter: string;
  rows: string[][];
  /** index de la ligne d'en-têtes (-1 si le fichier n'en a pas) */
  headerIndex: number;
  headers: string[];
  /** première ligne de données */
  dataStart: number;
  signature: string;
  guess: CsvMapping;
  /** true si la détection est sûre (en-têtes reconnus) */
  confident: boolean;
  balance?: Balance;
  bank?: string;
}

const DELIMS = [';', ',', '\t', '|'];

function detectDelimiter(text: string): string {
  const lines = text.split(/\r?\n/).filter((l) => l.trim()).slice(-30);
  let best = ';';
  let bestScore = -1;
  for (const d of DELIMS) {
    const counts = lines.map((l) => Papa.parse<string[]>(l, { delimiter: d }).data[0]?.length ?? 0);
    const freq = new Map<number, number>();
    counts.forEach((c) => c > 1 && freq.set(c, (freq.get(c) ?? 0) + 1));
    const [cols, n] = [...freq.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0] ?? [0, 0];
    const score = n * 10 + cols;
    if (cols > 1 && score > bestScore) {
      bestScore = score;
      best = d;
    }
  }
  return best;
}

const isAmount = (s: string) => /\d/.test(s) && parseAmount(s) != null && !looksLikeDate(s);

/** Une ligne "de données" : au moins une date et un montant. */
function isDataRow(r: string[]): boolean {
  return r.some((c) => looksLikeDate(c)) && r.some((c) => isAmount(c));
}

const H = {
  date: /^(DATE( D?E?\s*(L ?)?OPERATION| COMPTABLE| OPE)?|DATE)$/,
  dateAny: /DATE/,
  dateValue: /VALEUR/,
  label: /LIBELLE|DESCRIPTION|INTITULE|OPERATION|DETAIL|LABEL|NATURE|MOTIF|BENEFICIAIRE|INFORMATION/,
  amount: /^MONTANT|AMOUNT|SOMME|^VALEUR$/,
  debit: /DEBIT/,
  credit: /CREDIT/,
  ignore: /FRANCS|SOLDE|BALANCE|DEVISE|CATEGOR|POINT|TYPE|REFERENCE|NUMERO|ACCOUNT|COMPTE/,
};

function guessFromHeaders(headers: string[]): Partial<CsvMapping> {
  const n = headers.map(normalize);
  const m: Partial<CsvMapping> = { label: [] };
  n.forEach((h, i) => {
    if (H.ignore.test(h) && !H.label.test(h)) return;
    if (H.dateAny.test(h)) {
      if (m.date == null && !H.dateValue.test(h)) m.date = i;
      return;
    }
    if (H.debit.test(h) && m.debit == null) m.debit = i;
    else if (H.credit.test(h) && m.credit == null) m.credit = i;
    else if (H.amount.test(h) && m.amount == null) m.amount = i;
    else if (H.label.test(h)) m.label!.push(i);
  });
  if (m.date == null) {
    const i = n.findIndex((h) => H.dateAny.test(h));
    if (i >= 0) m.date = i;
  }
  return m;
}

/** Repli quand les en-têtes ne parlent pas : on regarde le contenu des colonnes. */
function guessFromData(rows: string[][]): Partial<CsvMapping> {
  const width = Math.max(...rows.map((r) => r.length));
  const stats = Array.from({ length: width }, (_, i) => {
    const vals = rows.map((r) => (r[i] ?? '').trim()).filter(Boolean);
    return {
      i,
      date: vals.filter(looksLikeDate).length / (rows.length || 1),
      amount: vals.filter(isAmount).length / (rows.length || 1),
      textLen: vals.reduce((s, v) => s + (/[A-Za-z]/.test(v) ? v.length : 0), 0) / (rows.length || 1),
      fill: vals.length / (rows.length || 1),
    };
  });
  const date = stats.filter((s) => s.date > 0.8).sort((a, b) => b.date - a.date)[0]?.i;
  const label = stats.filter((s) => s.i !== date).sort((a, b) => b.textLen - a.textLen)[0]?.i;
  const amounts = stats.filter((s) => s.i !== date && s.i !== label && s.amount > 0.2);
  const m: Partial<CsvMapping> = { date, label: label != null ? [label] : [] };
  const full = amounts.find((s) => s.amount > 0.8);
  if (full) m.amount = full.i;
  else if (amounts.length >= 2) {
    m.debit = amounts[0].i;
    m.credit = amounts[1].i;
  }
  return m;
}

/** Préambule type La Banque Postale : "Solde (EUROS) ;195,29" / "Date ;13/11/2026" */
function readPreamble(rows: string[][]): { balance?: Balance; bank?: string } {
  let amount: number | null = null;
  let date: string | null = null;
  let bank: string | undefined;
  for (const r of rows) {
    const k = normalize(r[0] ?? '');
    const v = (r[1] ?? '').trim();
    if (/^SOLDE/.test(k) && !/FRANC/.test(k) && amount == null) amount = parseAmount(v);
    else if (/^DATE/.test(k) && date == null) date = parseDate(v);
    if (/^TYPE$/.test(k) && /CCP/.test(normalize(v))) bank = 'La Banque Postale';
    if (/NUMERO COMPTE/.test(k) && bank == null) bank = undefined;
  }
  return { balance: amount != null && date ? { amount, date } : undefined, bank };
}

export function analyzeCsv(text: string): CsvAnalysis {
  const delimiter = detectDelimiter(text);
  const rows = Papa.parse<string[]>(text.trim(), { delimiter, skipEmptyLines: 'greedy' }).data.map((r) =>
    r.map((c) => (c ?? '').trim()),
  );
  const dataStart = rows.findIndex((r, i) => isDataRow(r) && rows.slice(i, i + 3).filter(isDataRow).length >= Math.min(2, rows.length - i));
  if (dataStart < 0) throw new ImportError("Je ne trouve aucune ligne avec une date et un montant dans ce fichier.");

  const headerIndex = dataStart > 0 && !isDataRow(rows[dataStart - 1]) ? dataStart - 1 : -1;
  const headers = headerIndex >= 0 ? rows[headerIndex] : rows[dataStart].map((_, i) => `Colonne ${i + 1}`);
  const data = rows.slice(dataStart).filter(isDataRow);
  const fromHeaders = headerIndex >= 0 ? guessFromHeaders(headers) : {};
  const fromData = guessFromData(data.slice(0, 50));

  const headerOk = fromHeaders.date != null && (fromHeaders.label?.length ?? 0) > 0 && (fromHeaders.amount != null || fromHeaders.debit != null || fromHeaders.credit != null);
  const picked = headerOk ? fromHeaders : { ...fromData, ...stripEmpty(fromHeaders) };
  const date = picked.date ?? fromData.date ?? 0;
  const guess: CsvMapping = {
    date,
    label: picked.label?.length ? picked.label : fromData.label ?? [1],
    amount: picked.amount,
    debit: picked.debit,
    credit: picked.credit,
    dateOrder: detectDateOrder(data.map((r) => r[date] ?? '')),
  };
  if (guess.amount == null && guess.debit == null && guess.credit == null) guess.amount = fromData.amount;

  const pre = readPreamble(rows.slice(0, Math.max(0, headerIndex)));
  return {
    delimiter,
    rows,
    headerIndex,
    headers,
    dataStart,
    signature: headerSignature(headers, delimiter),
    guess,
    confident: headerOk,
    balance: pre.balance,
    bank: pre.bank,
  };
}

function stripEmpty<T extends object>(o: T): Partial<T> {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v != null && !(Array.isArray(v) && !v.length))) as Partial<T>;
}

export function headerSignature(headers: string[], delimiter: string): string {
  return `${delimiter}|${headers.map((h) => normalize(h)).join('|')}`;
}

export class ImportError extends Error {}

/** Applique une correspondance de colonnes et renvoie les opérations. */
export function applyMapping(a: CsvAnalysis, m: CsvMapping): ParsedStatement {
  const out: ParsedTx[] = [];
  let skipped = 0;
  for (const r of a.rows.slice(a.dataStart)) {
    if (!isDataRow(r)) {
      if (r.some((c) => c)) skipped++;
      continue;
    }
    const date = parseDate(r[m.date] ?? '', m.dateOrder);
    let amount: number | null = null;
    if (m.amount != null) amount = parseAmount(r[m.amount]);
    else {
      const d = m.debit != null ? parseAmount(r[m.debit]) : null;
      const c = m.credit != null ? parseAmount(r[m.credit]) : null;
      if (d != null && d !== 0) amount = -Math.abs(d);
      else if (c != null) amount = Math.abs(c);
      else if (d === 0) amount = 0;
    }
    const rawLabel = m.label
      .map((i) => r[i] ?? '')
      .filter(Boolean)
      .join('\n')
      .trim();
    if (!date || amount == null || !rawLabel) {
      skipped++;
      continue;
    }
    if (amount === 0) continue;
    out.push({ date, amount, rawLabel });
  }
  if (!out.length) throw new ImportError("Aucune opération lisible avec ces colonnes. Vérifie la correspondance.");
  return { format: 'csv', transactions: out, balance: a.balance, bank: a.bank, skipped };
}

export { toISO };
