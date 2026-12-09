import { addDays, monthIndexFromName, parseDate, toISO } from './dates';
import { parseAmount } from './money';
import { normalize } from './text';
import type { ParsedStatement, ParsedTx } from './types';

/**
 * Lecture des relevés PDF La Banque Postale.
 * On reçoit les morceaux de texte de chaque page avec leur position (x, y),
 * tels que fournis par pdf.js. Cette partie est pure (testable sans PDF).
 */
export interface PdfTextItem {
  str: string;
  x: number;
  y: number;
  width: number;
}

interface Line {
  y: number;
  items: PdfTextItem[];
}

function toLines(items: PdfTextItem[]): Line[] {
  const lines: Line[] = [];
  for (const it of items) {
    if (!it.str.trim()) continue;
    const line = lines.find((l) => Math.abs(l.y - it.y) < 2.5);
    if (line) line.items.push(it);
    else lines.push({ y: it.y, items: [it] });
  }
  lines.forEach((l) => l.items.sort((a, b) => a.x - b.x));
  return lines.sort((a, b) => b.y - a.y); // haut de page d'abord
}

const AMOUNT_RE = /^[+-]?\s?\d{1,3}(?:[\s  .]\d{3})*,\d{2}$/;
const DAY_RE = /^\d{2}\/\d{2}$/;

export function isLbpStatement(pages: PdfTextItem[][]): boolean {
  const text = normalize(pages.flat().map((i) => i.str).join(' ').slice(0, 6000));
  return /BANQUE POSTALE/.test(text) && /VOS OPERATIONS/.test(text);
}

export function parseLbpPages(pages: PdfTextItem[][]): ParsedStatement {
  const allText = pages.flat().map((i) => i.str).join(' ');
  const norm = normalize(allText);

  // Période : "Ancien solde au 13/10/2026" … "Nouveau solde au 13/11/2026"
  const start = norm.match(/ANCIEN SOLDE AU (\d{2}\/\d{2}\/\d{4})/);
  const end = norm.match(/NOUVEAU SOLDE AU (\d{2}\/\d{2}\/\d{4})/);
  let endISO = end ? parseDate(end[1]) : null;
  if (!endISO) {
    const ed = norm.match(/EDITE LE (\d{1,2}) ([A-Z]+) (\d{4})/);
    if (ed) endISO = toISO(+ed[3], monthIndexFromName(ed[2]) + 1, +ed[1]);
  }
  const startISO = start ? parseDate(start[1]) : null;

  // titulaire : ligne "MR NOM PRENOM" de l'adresse (sert à reconnaître tes virements vers toi-même)
  let holder: string | undefined;
  for (const page of pages) {
    for (const line of toLines(page)) {
      const t = line.items.map((i) => i.str.trim()).join(' ').replace(/\s+/g, ' ');
      const m = t.match(/^(?:MR|MME|MLLE|M\.?|MONSIEUR|MADAME)\s+([A-ZÀ-Ü' -]{3,60})$/);
      if (m && !/\bOU\b|\bET\b/.test(m[1])) {
        holder = m[1].trim();
        break;
      }
    }
    if (holder) break;
  }

  const transactions: ParsedTx[] = [];
  let balance: ParsedStatement['balance'];
  let debitRight: number | null = null;
  let creditRight: number | null = null;
  let current: { day: string; lines: string[]; amount: number | null } | null = null;
  let labelX = 0;

  const flush = () => {
    if (current && current.amount != null) {
      transactions.push({ date: resolveYear(current.day, startISO, endISO), amount: current.amount, rawLabel: current.lines.join('\n') });
    }
    current = null;
  };

  for (const page of pages) {
    let inTable = false;
    for (const line of toLines(page)) {
      const texts = line.items.map((i) => i.str.trim());
      const joined = normalize(texts.join(' '));

      // En-tête du tableau : repère la position des colonnes Débit / Crédit
      const deb = line.items.find((i) => /^D[ée]bit/i.test(i.str.trim()));
      const cre = line.items.find((i) => /^Cr[ée]dit/i.test(i.str.trim()));
      if (deb && cre) {
        debitRight = deb.x + deb.width;
        creditRight = cre.x + cre.width;
        labelX = line.items.find((i) => /^Op[ée]ration/i.test(i.str.trim()))?.x ?? 0;
        inTable = true;
        continue;
      }
      if (!inTable) continue;

      if (/^NOUVEAU SOLDE AU/.test(joined) || /TOTAL DES OPERATIONS/.test(joined)) {
        flush();
        if (/^NOUVEAU SOLDE AU/.test(joined)) {
          const amt = line.items.filter((i) => AMOUNT_RE.test(i.str.trim())).pop();
          const d = joined.match(/(\d{2}\/\d{2}\/\d{4})/);
          if (amt && d) {
            const v = parseAmount(amt.str)!;
            // un solde négatif apparaît dans la colonne Débit
            const negative = debitRight != null && creditRight != null && nearer(amt, debitRight, creditRight) === 'debit';
            balance = { amount: negative ? -Math.abs(v) : v, date: parseDate(d[1])! };
          }
          inTable = false;
        }
        continue;
      }
      if (/^ANCIEN SOLDE/.test(joined)) continue;

      const first = line.items[0];
      if (DAY_RE.test(first.str.trim()) && first.x < labelX - 5) {
        flush();
        current = { day: first.str.trim(), lines: [], amount: null };
      }
      if (!current) continue;
      // une ligne de suite doit commencer dans la colonne "Opération" (exclut pieds de page, numéros de page…)
      const isNewOp = DAY_RE.test(first.str.trim()) && first.x < labelX - 5;
      if (!isNewOp && Math.abs(first.x - labelX) > 8) continue;
      for (const it of line.items) {
        const s = it.str.trim();
        if (it === first && DAY_RE.test(s) && first.x < labelX - 5) continue;
        if (AMOUNT_RE.test(s) && debitRight != null && creditRight != null && it.x > labelX + 200) {
          const v = Math.abs(parseAmount(s)!);
          current.amount = nearer(it, debitRight, creditRight) === 'debit' ? -v : v;
        } else {
          current.lines.push(s);
        }
      }
    }
    // une opération peut continuer sur la page suivante : on ne vide qu'à la prochaine date
  }
  flush();
  return {
    format: 'pdf-lbp',
    transactions: dedupeLines(transactions),
    balance,
    bank: 'La Banque Postale',
    holder,
    skipped: 0,
  };
}

function nearer(it: PdfTextItem, debitRight: number, creditRight: number): 'debit' | 'credit' {
  const right = it.x + it.width;
  return Math.abs(right - debitRight) <= Math.abs(right - creditRight) ? 'debit' : 'credit';
}

/** Regroupe les morceaux d'une même ligne de libellé. */
function dedupeLines(txs: ParsedTx[]): ParsedTx[] {
  return txs.map((t) => ({ ...t, rawLabel: t.rawLabel.split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n') }));
}

/** "14/10" → "2026-10-14" en choisissant l'année qui tombe dans la période du relevé. */
function resolveYear(day: string, startISO: string | null, endISO: string | null): string {
  const [d, m] = day.split('/').map(Number);
  const ref = endISO ?? startISO ?? new Date().toISOString().slice(0, 10);
  const y = Number(ref.slice(0, 4));
  const candidate = toISO(y, m, d) ?? `${y}-01-01`;
  // une opération ne peut pas être postérieure à la fin du relevé : sinon, année précédente
  if (candidate > addDays(ref, 7)) return toISO(y - 1, m, d) ?? candidate;
  return candidate;
}
