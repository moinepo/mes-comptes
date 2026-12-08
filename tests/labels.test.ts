import { describe, expect, it } from 'vitest';
import { cleanLabel } from '../src/core/labels';

describe('nettoyage des libellés', () => {
  it.each([
    ['CB CARREFOUR 12/11 MARSEILLE', 'Carrefour'],
    ['ACHAT CB UBER *EATS HEL 13.10.26\nEUR 40,67 CARTE NO 674', 'Uber Eats'],
    ['ACHAT CB UBER *ONE ME 25.10.26', 'Uber One'],
    ['ACHAT CB PHARMACIE DU S 13.10.26\nCARTE NUMERO 674', 'Pharmacie'],
    ['ACHAT CB HA TACOS 23.10.26\nCARTE NUMERO 674', 'Ha Tacos'],
    ['ACHAT CB SUMUP *BOULANGERIE M 09.11.26', 'Boulangerie M'],
    ['PAIEMENT PAR CARTE X1234 MONOPRIX 12/11', 'Monoprix'],
    ['PRLV SEPA FREE MOBILE ECH/081126', 'Free Mobile'],
    ['PRELEVEMENT DE BASIC FIT FR PRLV 1234567', 'Basic-Fit'],
    ['VIREMENT DE CAF BOUCHES DU RHONE\n83861810V16 REFERENCE : 0190288600021001', 'CAF'],
    ['VIREMENT DE DDFIP ALPES MARITIMES\n150060000AIX BOURSE 10-2026', 'Bourse'],
    ['VIREMENT INSTANTANE DE\nM OU MME DUPONT SYLVIE', 'Virement de Dupont Sylvie'],
    ['VIREMENT INSTANTANE WERO A\nLUCAS M', 'Wero à Lucas M'],
    ['VIREMENT INSTANTANE WERO DE\nMLLE MARTIN INES T WERO 87e9a7f9c34c4b3eacdce4405c0d20', 'Wero de Martin Ines T'],
    ['VIREMENT POUR\nASSOCIATION SPORTIVE COMPTE FR7613369000103102210401221 A63136855B624DBF90F384820897A4E5', 'Virement à Association Sportive'],
    ['CARTE X0674 08/11/26 A 21H35\nRETRAIT DAB AIX EN PROVENC', "Retrait d'espèces"],
  ])('%s → %s', (raw, expected) => expect(cleanLabel(raw).label).toBe(expected));

  it('donne la même clé pour un même marchand malgré les détails', () => {
    expect(cleanLabel('ACHAT CB UBER *EATS 16.10.26\nEUR 18,32 CARTE NO 674').key).toBe(cleanLabel('ACHAT CB UBER *EATS HEL 13.10.26').key);
  });
});
