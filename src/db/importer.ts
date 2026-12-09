import { analyzeCsv, applyMapping, decodeBytes, ImportError, type CsvAnalysis } from '../core/csv';
import { classifyAll } from '../core/classify';
import { withFingerprints } from '../core/fingerprint';
import { cleanLabel } from '../core/labels';
import { isOfx, parseOfx } from '../core/ofx';
import { isLbpStatement, parseLbpPages, type PdfTextItem } from '../core/pdf-lbp';
import { matchPending, merge } from '../core/reconcile';
import { uid } from '../core/text';
import type { Balance, CsvMapping, ImportRecord, ParsedStatement, Transaction } from '../core/types';
import { reclassifyAll } from './classifier';
import { db, getSetting, setSetting, SETTINGS } from './db';

export { ImportError };

/** Étape 1 : lire le fichier. Un CSV inconnu demande une correspondance de colonnes. */
export type ReadResult =
  | { kind: 'parsed'; statement: ParsedStatement }
  | { kind: 'needs-mapping'; analysis: CsvAnalysis };

export async function readStatementFile(
  name: string,
  bytes: Uint8Array,
  extractPdf: (b: Uint8Array) => Promise<PdfTextItem[][]>,
): Promise<ReadResult> {
  const isPdf = bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46; // %PDF
  if (isPdf || /\.pdf$/i.test(name)) {
    const pages = await extractPdf(bytes);
    if (!isLbpStatement(pages))
      throw new ImportError("Ce PDF n'est pas un relevé La Banque Postale. Pour une autre banque, utilise l'export CSV ou OFX de ton espace client.");
    const statement = parseLbpPages(pages);
    if (!statement.transactions.length) throw new ImportError('Aucune opération trouvée dans ce relevé PDF.');
    return { kind: 'parsed', statement };
  }
  const text = decodeBytes(bytes);
  if (isOfx(text)) {
    const statement = parseOfx(text);
    if (!statement.transactions.length) throw new ImportError('Aucune opération trouvée dans ce fichier OFX.');
    return { kind: 'parsed', statement };
  }
  const analysis = analyzeCsv(text);
  const profile = await db.importProfiles.get(analysis.signature);
  if (profile) return { kind: 'parsed', statement: applyMapping(analysis, profile.mapping) };
  return { kind: 'needs-mapping', analysis };
}

export async function saveProfile(a: CsvAnalysis, mapping: CsvMapping) {
  await db.importProfiles.put({
    id: a.signature,
    name: a.bank ?? 'Mon relevé CSV',
    delimiter: a.delimiter,
    mapping,
    updatedAt: Date.now(),
  });
}

/** Étape 2 : préparer (anti-doublons, rapprochement, catégorisation) sans rien écrire. */
export interface ImportPreview {
  statement: ParsedStatement;
  toAdd: Transaction[];
  duplicates: number;
  reconciled: number;
  /** Opérations classées par supposition (à vérifier si tu veux) */
  guesses: number;
  periodStart?: string;
  periodEnd?: string;
}

export async function prepareImport(statement: ParsedStatement, importId = uid()): Promise<ImportPreview> {
  const withFp = withFingerprints(statement.transactions);
  const existing = new Set(
    (await db.transactions.where('fingerprint').anyOf(withFp.map((t) => t.fingerprint)).toArray()).map((t) => t.fingerprint),
  );
  const fresh = withFp.filter((t) => !existing.has(t.fingerprint));
  const now = Date.now();
  let txs: Transaction[] = fresh.map((t, i) => {
    const c = cleanLabel(t.rawLabel);
    return {
      id: uid(),
      date: t.date,
      amount: t.amount,
      rawLabel: t.rawLabel,
      label: c.label,
      key: c.key,
      categoryId: null,
      categorySource: 'none',
      source: 'import',
      status: 'cleared',
      importId,
      fingerprint: t.fingerprint,
      createdAt: now + i,
    } satisfies Transaction;
  });
  // classement automatique de tout, avec l'historique (séries, tes corrections passées)
  const [existingAll, rules, savedHolder] = await Promise.all([db.transactions.toArray(), db.rules.toArray(), getSetting<string>(SETTINGS.holderName)]);
  const classified = new Map(classifyAll([...existingAll, ...txs], rules, savedHolder ?? statement.holder).map((t) => [t.id, t]));
  txs = txs.map((t) => classified.get(t.id) ?? t);
  const pending = await db.transactions.where('status').equals('pending').toArray();
  const matches = matchPending(txs, pending);
  txs = txs.map((t) => (matches.has(t) ? merge(t, matches.get(t)!) : t));
  const dates = statement.transactions.map((t) => t.date).sort();
  return {
    statement,
    toAdd: txs,
    duplicates: withFp.length - fresh.length,
    reconciled: matches.size,
    guesses: txs.filter((t) => t.categorySource === 'auto').length,
    periodStart: dates[0],
    periodEnd: dates[dates.length - 1],
  };
}

/** Étape 3 : enregistrer. Tout ou rien (transaction de base de données). */
export async function commitImport(preview: ImportPreview, fileName: string): Promise<ImportRecord> {
  const importId = preview.toAdd[0]?.importId ?? uid();
  const prevBalance = (await getSetting<Balance>(SETTINGS.balance)) ?? null;
  const b = preview.statement.balance;
  const useBalance = b && (!prevBalance || b.date >= prevBalance.date);
  const record: ImportRecord = {
    id: importId,
    fileName,
    format: preview.statement.format,
    importedAt: Date.now(),
    added: preview.toAdd.length,
    duplicates: preview.duplicates,
    reconciled: preview.reconciled,
    periodStart: preview.periodStart,
    periodEnd: preview.periodEnd,
    balance: useBalance ? b : undefined,
    prevBalance: useBalance ? prevBalance : undefined,
  };
  await db.transaction('rw', db.transactions, db.imports, db.settings, async () => {
    const manualIds = preview.toAdd.map((t) => t.reconciledManual?.id).filter(Boolean) as string[];
    await db.transactions.bulkDelete(manualIds);
    await db.transactions.bulkAdd(preview.toAdd);
    await db.imports.add(record);
    if (useBalance) await setSetting(SETTINGS.balance, b);
    await setSetting(SETTINGS.lastImportAt, Date.now());
    if (preview.statement.holder && !(await getSetting(SETTINGS.holderName))) await setSetting(SETTINGS.holderName, preview.statement.holder);
  });
  await reclassifyAll();
  return record;
}

/** Annule un import : retire ses opérations et restaure les saisies manuelles fusionnées. */
export async function undoImport(importId: string) {
  await db.transaction('rw', db.transactions, db.imports, db.settings, async () => {
    const rec = await db.imports.get(importId);
    const txs = await db.transactions.where('importId').equals(importId).toArray();
    const restored = txs.map((t) => t.reconciledManual).filter(Boolean) as Transaction[];
    await db.transactions.bulkDelete(txs.map((t) => t.id));
    await db.transactions.bulkPut(restored);
    await db.imports.delete(importId);
    if (rec?.balance) {
      const cur = await getSetting<Balance>(SETTINGS.balance);
      if (cur && cur.date === rec.balance.date && cur.amount === rec.balance.amount) await setSetting(SETTINGS.balance, rec.prevBalance ?? null);
    }
  });
  await reclassifyAll();
}

/** Import complet en une fois (utilisé par les tests et l'import d'exemple). */
export async function importStatement(statement: ParsedStatement, fileName: string) {
  const preview = await prepareImport(statement);
  return commitImport(preview, fileName);
}
