/**
 * Lit un montant écrit à la française ou à l'anglaise et renvoie des centimes.
 * "1 234,56" · "-12,50" · "12.50" · "1.234,56" · "+12,00 €" · "(12,00)" · "12,5-"
 */
export function parseAmount(input: string | number | null | undefined): number | null {
  if (input == null) return null;
  if (typeof input === 'number') return Number.isFinite(input) ? Math.round(input * 100) : null;
  let s = input.trim();
  if (!s) return null;
  let negative = false;
  if (/^\(.*\)$/.test(s)) {
    negative = true;
    s = s.slice(1, -1);
  }
  s = s.replace(/[€$£¤]|EUR|eur/g, '').replace(/[\s  ']/g, '');
  if (s.endsWith('-')) {
    negative = !negative;
    s = s.slice(0, -1);
  }
  if (s.startsWith('-') || s.startsWith('−')) {
    negative = !negative;
    s = s.slice(1);
  } else if (s.startsWith('+')) s = s.slice(1);
  if (!/^[\d.,]+$/.test(s) || !/\d/.test(s)) return null;

  const lastComma = s.lastIndexOf(',');
  const lastDot = s.lastIndexOf('.');
  let decimalSep: ',' | '.' | null = null;
  if (lastComma >= 0 && lastDot >= 0) decimalSep = lastComma > lastDot ? ',' : '.';
  else if (lastComma >= 0) decimalSep = s.length - lastComma - 1 === 3 && (s.match(/,/g)!.length > 1) ? null : ',';
  else if (lastDot >= 0) {
    // "1.234" seul : milliers si 3 chiffres après et plusieurs points, sinon décimal
    const after = s.length - lastDot - 1;
    decimalSep = after === 3 && s.match(/\./g)!.length > 1 ? null : '.';
  }
  let intPart = s;
  let decPart = '';
  if (decimalSep) {
    const idx = s.lastIndexOf(decimalSep);
    intPart = s.slice(0, idx);
    decPart = s.slice(idx + 1);
  }
  intPart = intPart.replace(/[.,]/g, '');
  if (decPart.length > 2) decPart = decPart.slice(0, 3); // arrondi plus bas
  const value = Number(`${intPart || '0'}.${decPart || '0'}`);
  if (!Number.isFinite(value)) return null;
  const cents = Math.round(value * 100);
  return negative ? -cents : cents;
}

const fmt = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtShort = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });

/** 2347 → "23,47 €" ; avec sign: true → "+ 23,47 €" / "− 23,47 €" */
export function formatEUR(cents: number, opts: { sign?: boolean; short?: boolean } = {}): string {
  const abs = Math.abs(cents) / 100;
  const body = (opts.short && Number.isInteger(abs) ? fmtShort : fmt).format(abs).replace(/[  ]/g, ' ');
  const prefix = cents < 0 ? '− ' : opts.sign && cents > 0 ? '+ ' : '';
  return `${prefix}${body} €`;
}

/** Saisie clavier ("12,5") → centimes positifs */
export function parseUserAmount(s: string): number | null {
  const v = parseAmount(s.replace(/[^\d.,]/g, ''));
  return v == null ? null : Math.abs(v);
}

/** Montant arrondi à l'euro inférieur, sans centimes ("42 €") — pour ce que tu peux dépenser */
export function euros(cents: number, opts: { sign?: boolean } = {}): string {
  const whole = cents >= 0 ? Math.floor(cents / 100) * 100 : -Math.ceil(-cents / 100) * 100;
  return formatEUR(whole, { ...opts, short: true });
}
