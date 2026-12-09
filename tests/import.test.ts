import 'fake-indexeddb/auto';
import fs from 'fs';
import { beforeEach, describe, expect, it } from 'vitest';
import { analyzeCsv, applyMapping, decodeBytes } from '../src/core/csv';
import { currentBalance } from '../src/core/stats';
import type { ParsedStatement } from '../src/core/types';
import { addManual, correctCategory } from '../src/db/actions';
import { getSetting, useTestDb, type MesComptesDB } from '../src/db/db';
import { importStatement, prepareImport, undoImport } from '../src/db/importer';

let n = 0;
let db: MesComptesDB;
beforeEach(async () => {
  db = useTestDb(`test-${++n}`);
  await db.open();
});

const sample = (): ParsedStatement => {
  const a = analyzeCsv(decodeBytes(fs.readFileSync('public/exemple/releve-exemple.csv')));
  return applyMapping(a, a.guess);
};
const st = (txs: Array<[string, number, string]>, balance?: ParsedStatement['balance']): ParsedStatement => ({
  format: 'csv',
  transactions: txs.map(([date, amount, rawLabel]) => ({ date, amount, rawLabel })),
  balance,
  skipped: 0,
});

describe('anti-doublons', () => {
  it('réimporter le même relevé n’ajoute rien', async () => {
    const r1 = await importStatement(sample(), 'a.csv');
    expect(r1.added).toBe(93);
    const r2 = await importStatement(sample(), 'a.csv');
    expect(r2.added).toBe(0);
    expect(r2.duplicates).toBe(93);
    expect(await db.transactions.count()).toBe(93);
  });

  it('garde deux opérations identiques le même jour, sans les dupliquer ensuite', async () => {
    const two = st([
      ['2026-11-20', -120, 'ACHAT CB CAFE DE LA GARE 20.11.26'],
      ['2026-11-20', -120, 'ACHAT CB CAFE DE LA GARE 20.11.26'],
    ]);
    expect((await importStatement(two, 'a')).added).toBe(2);
    expect((await importStatement(two, 'b')).added).toBe(0);
    // un relevé plus long qui en contient un troisième n'ajoute que celui-là
    const three = st([...two.transactions.map((t) => [t.date, t.amount, t.rawLabel] as [string, number, string]), ['2026-11-20', -120, 'ACHAT CB CAFE DE LA GARE 20.11.26']]);
    expect((await importStatement(three, 'c')).added).toBe(1);
  });

  it('relevés qui se chevauchent : seules les nouvelles opérations entrent', async () => {
    await importStatement(st([['2026-11-01', -500, 'CB A'], ['2026-11-02', -600, 'CB B']]), 'oct');
    const r = await importStatement(st([['2026-11-02', -600, 'CB B'], ['2026-11-03', -700, 'CB C']]), 'nov');
    expect(r.added).toBe(1);
    expect(r.duplicates).toBe(1);
  });

  it('même opération lue en PDF puis en CSV (mise en forme différente) : pas de doublon', async () => {
    await importStatement({ ...st([['2026-10-15', -4067, 'ACHAT CB UBER *EATS HEL 13.10.26\nEUR 40,67 CARTE NO 674']]), format: 'pdf-lbp' }, 'releve.pdf');
    const r = await importStatement(st([['2026-10-15', -4067, 'ACHAT CB UBER *EATS HEL 13.10.26 EUR 40,67 CARTE NO 674']]), 'export.csv');
    expect(r.added).toBe(0);
  });
});

describe('import complet', () => {
  it('catégorise, mémorise le solde et peut être annulé', async () => {
    const r = await importStatement(sample(), 'a.csv');
    const all = await db.transactions.toArray();
    expect(all.filter((t) => t.categoryId).length).toBeGreaterThan(60);
    const bal = await getSetting<{ amount: number; date: string }>('balance');
    expect(bal?.date).toBe('2026-12-06');
    await undoImport(r.id);
    expect(await db.transactions.count()).toBe(0);
    expect(await getSetting('balance')).toBeNull();
  });

  it('rapproche une saisie manuelle quand elle apparaît dans le relevé', async () => {
    await addManual({ amount: -1250, label: 'Boulangerie', categoryId: 'courses', date: '2026-11-18', payment: 'card' });
    const preview = await prepareImport(st([['2026-11-20', -1250, 'ACHAT CB SUMUP *MAISON PAIN 18.11.26']]));
    expect(preview.reconciled).toBe(1);
    const r = await importStatement(st([['2026-11-20', -1250, 'ACHAT CB SUMUP *MAISON PAIN 18.11.26']]), 'x');
    const all = await db.transactions.toArray();
    expect(all).toHaveLength(1);
    expect(all[0]).toMatchObject({ source: 'import', label: 'Boulangerie', categoryId: 'courses', categorySource: 'manual' });
    await undoImport(r.id); // annuler l'import rend la saisie manuelle
    expect((await db.transactions.toArray())[0]).toMatchObject({ source: 'manual', status: 'pending' });
  });

  it('les espèces ne sont jamais rapprochées et ne touchent pas le solde', async () => {
    await addManual({ amount: -1250, label: 'Marché', categoryId: 'courses', date: '2026-11-18', payment: 'cash' });
    await addManual({ amount: -500, label: 'Kebab', categoryId: null, date: '2026-11-19', payment: 'card' });
    await importStatement(st([['2026-11-20', -1250, 'CB TRUC']], { amount: 10000, date: '2026-11-17' }), 'x');
    const all = await db.transactions.toArray();
    expect(all).toHaveLength(3);
    expect(currentBalance({ amount: 10000, date: '2026-11-17' }, all)).toBe(10000 - 1250 - 500);
  });
});

describe('apprentissage', () => {
  it('tout est classé, et une correction est retenue pour les opérations semblables', async () => {
    await importStatement(
      st([
        ['2026-10-28', -1089, 'ACHAT CB JEDOMIEU 27.10.26'],
        ['2026-11-04', -1709, 'ACHAT CB JEDOMIEU 03.11.26\nCARTE NUMERO 674'],
      ]),
      'x',
    );
    const [first] = await db.transactions.orderBy('date').toArray();
    expect([first.categoryId, first.categorySource]).toEqual(['divers', 'auto']); // supposition
    const r = await correctCategory(first, 'courses');
    expect([r.learned, r.updated]).toEqual([true, 1]);
    expect((await db.transactions.toArray()).every((t) => t.categoryId === 'courses')).toBe(true);
    // « Annuler » remet tout comme avant, règle comprise
    await r.undo();
    expect((await db.transactions.toArray()).map((t) => t.categoryId)).toEqual(['divers', 'divers']);
    expect(await db.rules.where('origin').equals('user').count()).toBe(0);
    await correctCategory(first, 'courses');
    // et les prochains imports l'appliquent automatiquement
    await importStatement(st([['2026-11-20', -900, 'ACHAT CB JEDOMIEU 19.11.26']]), 'y');
    expect((await db.transactions.orderBy('date').last())!.categoryId).toBe('courses');
  });
});
