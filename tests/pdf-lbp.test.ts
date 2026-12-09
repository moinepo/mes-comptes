import { describe, expect, it } from 'vitest';
import { isLbpStatement, parseLbpPages, type PdfTextItem } from '../src/core/pdf-lbp';

/** Reproduit la mise en page d'un relevé PDF La Banque Postale (positions en points). */
const it_ = (str: string, x: number, y: number, width = str.length * 4.5): PdfTextItem => ({ str, x, y, width });
const amountAt = (str: string, right: number, y: number) => it_(str, right - str.length * 4.3, y, str.length * 4.3);
const DEBIT_R = 468;
const CREDIT_R = 539;

const page1: PdfTextItem[] = [
  it_('Relevé de votre CCP - n° 11', 43, 741),
  it_('Relevé édité le', 407, 747),
  it_('16 novembre 2026', 466, 747),
  it_('La Banque Postale - S.A.', 43, 53),
  it_('MR', 312, 634, 11),
  it_('DUPONT', 330, 634, 30),
  it_('JEAN', 365, 634, 20),
  it_('CHEZ MR DUPONT PAUL', 312, 626),
  it_('Vos opérations', 51, 470),
  it_('Date', 53, 450),
  it_('Opération', 90, 450),
  it_('Débit (¤)', 438, 450, 30),
  it_('Crédit (¤)', 506, 450, 33),
  it_('Ancien solde au 13/10/2026', 300, 435),
  amountAt('229,57', CREDIT_R, 435),
  it_('14/10', 53, 420),
  it_('ACHAT CB PHARMACIE DU S 13.10.26', 90, 420),
  amountAt('20,14', DEBIT_R, 420),
  it_('CARTE NUMERO 674', 90, 411),
  it_('15/10', 53, 400),
  it_('VIREMENT DE CAF BOUCHES DU RHONE', 90, 400),
  amountAt('125,00', CREDIT_R, 400),
  it_('83861810V16 REFERENCE : 0190288600021001', 90, 391),
  it_('30/12', 53, 380), // date après la fin du relevé → forcément l'année précédente
  it_('VIREMENT INSTANTANE DE', 90, 380),
  it_('M OU MME DUPONT SYLVIE', 90, 371),
  amountAt('1 350,00', CREDIT_R, 380),
];
const page2: PdfTextItem[] = [
  it_('Date', 53, 682),
  it_('Opération', 90, 682),
  it_('Débit (¤)', 438, 682, 30),
  it_('Crédit (¤)', 506, 682, 33),
  it_('10/11', 53, 669),
  it_('ACHAT CB UBER *EATS 09.11.26', 90, 669),
  amountAt('13,00', DEBIT_R, 669),
  it_('EUR 13,00 CARTE NO 674', 90, 660),
  it_('Total des opérations', 300, 640),
  amountAt('33,14', DEBIT_R, 640),
  amountAt('1 475,00', CREDIT_R, 640),
  it_('Nouveau solde au 13/11/2026', 300, 620),
  amountAt('1 671,43', CREDIT_R, 620),
];

describe('relevé PDF La Banque Postale', () => {
  it('se reconnaît', () => expect(isLbpStatement([page1, page2])).toBe(true));

  const s = parseLbpPages([page1, page2]);

  it('lit chaque opération, sur plusieurs pages, avec débit/crédit selon la colonne', () => {
    expect(s.transactions.map((t) => [t.date, t.amount])).toEqual([
      ['2026-10-14', -2014],
      ['2026-10-15', 12500],
      ['2025-12-30', 135000],
      ['2026-11-10', -1300],
    ]);
  });

  it('garde les lignes de détail dans le libellé brut', () => {
    expect(s.transactions[0].rawLabel).toBe('ACHAT CB PHARMACIE DU S 13.10.26\nCARTE NUMERO 674');
    expect(s.transactions[2].rawLabel).toBe('VIREMENT INSTANTANE DE\nM OU MME DUPONT SYLVIE');
  });

  it('lit le titulaire du compte', () => expect(s.holder).toBe('DUPONT JEAN'));

  it('retrouve le nouveau solde', () => expect(s.balance).toEqual({ amount: 167143, date: '2026-11-13' }));
});
