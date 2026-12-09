import { describe, expect, it } from 'vitest';
import { parseAmount, formatEUR } from '../src/core/money';
import { detectDateOrder, parseDate } from '../src/core/dates';

describe('montants', () => {
  it.each([
    ['23,47', 2347],
    ['-23,47', -2347],
    ['1 234,56', 123456],
    ['1 234,56', 123456],
    ['1.234,56', 123456],
    ['1,234.56', 123456],
    ['12.5', 1250],
    ['+12,00 €', 1200],
    ['(12,00)', -1200],
    ['12,50-', -1250],
    ['−5,99', -599],
    ['0,00', 0],
  ])('%s → %i centimes', (input, cents) => expect(parseAmount(input)).toBe(cents));

  it('refuse ce qui n’est pas un montant', () => {
    expect(parseAmount('ACHAT CB')).toBeNull();
    expect(parseAmount('13/11/2026')).toBeNull();
    expect(parseAmount('')).toBeNull();
  });

  it('affiche à la française', () => {
    // espaces insécables : « 18 € » ne se coupe jamais en fin de ligne
    const nb = (x: string) => x.replace(/ /g, '\u00a0');
    expect(formatEUR(-2347)).toBe(nb('− 23,47 €'));
    expect(formatEUR(123456, { sign: true })).toBe(nb('+ 1 234,56 €'));
  });
});

describe('dates', () => {
  it('lit les formats courants', () => {
    expect(parseDate('13/11/2026')).toBe('2026-11-13');
    expect(parseDate('13/11/26')).toBe('2026-11-13');
    expect(parseDate('13.11.2026')).toBe('2026-11-13');
    expect(parseDate('2026-11-13')).toBe('2026-11-13');
    expect(parseDate('20261113')).toBe('2026-11-13');
    expect(parseDate('31/02/2026')).toBeNull();
  });
  it('devine jour/mois sur une colonne', () => {
    expect(detectDateOrder(['01/02/2026', '13/02/2026'])).toBe('dmy');
    expect(detectDateOrder(['02/13/2026', '02/01/2026'])).toBe('mdy');
    expect(detectDateOrder(['2026-02-13'])).toBe('ymd');
  });
});
