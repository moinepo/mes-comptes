import fs from 'fs';
import { describe, expect, it } from 'vitest';
import { analyzeCsv, applyMapping, decodeBytes } from '../src/core/csv';
import { isOfx, parseOfx } from '../src/core/ofx';

const LBP = `Numéro Compte   ;0000000X000
Type   ;CCP
Compte tenu en  ;euros
Date      ;13/11/2026
Solde (EUROS)   ;195,29
Solde (FRANCS)  ;1281,02

Date;Libellé;Montant(EUROS);Montant(FRANCS)
13/11/2026;"VIREMENT DE CAF BOUCHES DU RHONE";125,00;819,96
12/11/2026;"ACHAT CB FIVE GUYS 11.11.26 CARTE NUMERO 123";-13,00;-85,27
10/11/2026;"CARTE X1234 08/11/26 A 21H35 RETRAIT DAB";-30,00;-196,79
`;

/** encode en Windows-1252 (comme les exports La Banque Postale) */
const latin1 = (s: string) => Uint8Array.from([...s].map((c) => c.charCodeAt(0)));

describe('détection du format CSV', () => {
  it('La Banque Postale : préambule, ";" , virgule décimale, solde', () => {
    const a = analyzeCsv(decodeBytes(latin1(LBP)));
    expect(a.delimiter).toBe(';');
    expect(a.headers[1]).toBe('Libellé'); // accents bien décodés depuis Windows-1252
    expect(a.confident).toBe(true);
    expect(a.guess).toMatchObject({ date: 0, label: [1], amount: 2, dateOrder: 'dmy' });
    expect(a.balance).toEqual({ amount: 19529, date: '2026-11-13' });
    const s = applyMapping(a, a.guess);
    expect(s.transactions).toEqual([
      { date: '2026-11-13', amount: 12500, rawLabel: 'VIREMENT DE CAF BOUCHES DU RHONE' },
      { date: '2026-11-12', amount: -1300, rawLabel: 'ACHAT CB FIVE GUYS 11.11.26 CARTE NUMERO 123' },
      { date: '2026-11-10', amount: -3000, rawLabel: 'CARTE X1234 08/11/26 A 21H35 RETRAIT DAB' },
    ]);
  });

  it('colonnes Débit / Crédit séparées, UTF-8 avec BOM', () => {
    const text = '﻿Date;Libellé;Débit euros;Crédit euros;\n02/11/2026;"CB MONOPRIX 01/11";12,40;;\n05/11/2026;"VIR CAF";;125,00;\n';
    const a = analyzeCsv(decodeBytes(new TextEncoder().encode(text)));
    expect(a.guess).toMatchObject({ date: 0, label: [1], debit: 2, credit: 3 });
    const s = applyMapping(a, a.guess);
    expect(s.transactions.map((t) => t.amount)).toEqual([-1240, 12500]);
  });

  it('format anglais : virgule, point décimal, dates ISO, plusieurs colonnes de libellé', () => {
    const text = 'Date,Date valeur,Libellé,Détail,Montant,Devise\n2026-11-02,2026-11-03,CARTE,"MONOPRIX PARIS",-12.40,EUR\n2026-11-05,2026-11-05,VIR,"CAF",125.00,EUR\n';
    const a = analyzeCsv(text);
    expect(a.delimiter).toBe(',');
    expect(a.guess).toMatchObject({ date: 0, label: [2, 3], amount: 4, dateOrder: 'ymd' });
    expect(applyMapping(a, a.guess).transactions[0]).toEqual({ date: '2026-11-02', amount: -1240, rawLabel: 'CARTE\nMONOPRIX PARIS' });
  });

  it('sans en-têtes : devine les colonnes au contenu', () => {
    const text = '02/11/2026;CB MONOPRIX;-12,40\n03/11/2026;CB SNCF;-45,00\n05/11/2026;VIR CAF;125,00\n';
    const a = analyzeCsv(text);
    expect(a.headerIndex).toBe(-1);
    expect(a.confident).toBe(false); // → l'appli affichera l'écran de correspondance
    expect(a.guess).toMatchObject({ date: 0, label: [1], amount: 2 });
  });

  it('le relevé d’exemple fourni se lit en entier', () => {
    const a = analyzeCsv(decodeBytes(fs.readFileSync('public/exemple/releve-exemple.csv')));
    const s = applyMapping(a, a.guess);
    expect(s.transactions.length).toBe(93);
    expect(s.skipped).toBe(0);
    expect(a.balance?.date).toBe('2026-12-06');
  });

  it('refuse un fichier sans opérations', () => {
    expect(() => analyzeCsv('bonjour;monde\nrien;ici\n')).toThrow(/aucune ligne/i);
  });
});

describe('OFX', () => {
  const OFX = `OFXHEADER:100
DATA:OFXSGML
<OFX><BANKMSGSRSV1><STMTTRNRS><STMTRS><BANKTRANLIST>
<STMTTRN><TRNTYPE>DEBIT<DTPOSTED>20261112<TRNAMT>-13.00<FITID>1<NAME>CB FIVE GUYS<MEMO>11/11
</STMTTRN>
<STMTTRN><TRNTYPE>CREDIT<DTPOSTED>20261113120000<TRNAMT>125.00<FITID>2<NAME>VIR CAF
</STMTTRN>
</BANKTRANLIST><LEDGERBAL><BALAMT>195.29<DTASOF>20261113</LEDGERBAL></STMTRS></STMTTRNRS></BANKMSGSRSV1></OFX>`;
  it('lit opérations et solde', () => {
    expect(isOfx(OFX)).toBe(true);
    const s = parseOfx(OFX);
    expect(s.transactions).toEqual([
      { date: '2026-11-12', amount: -1300, rawLabel: 'CB FIVE GUYS\n11/11' },
      { date: '2026-11-13', amount: 12500, rawLabel: 'VIR CAF' },
    ]);
    expect(s.balance).toEqual({ amount: 19529, date: '2026-11-13' });
  });
});
