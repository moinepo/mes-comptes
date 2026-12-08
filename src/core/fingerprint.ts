import { cleanLabel } from './labels';
import type { ParsedTx } from './types';

/**
 * Empreinte d'une opération : date + montant + marchand (clé nettoyée).
 * Utiliser la clé nettoyée plutôt que le libellé brut rend l'empreinte identique
 * entre le PDF et le CSV d'une même banque, même si la mise en forme diffère.
 */
export function baseFingerprint(t: ParsedTx): string {
  const key = cleanLabel(t.rawLabel).key.replace(/\s+/g, '');
  return `${t.date}|${t.amount}|${key}`;
}

/**
 * Ajoute un numéro d'occurrence : deux cafés identiques le même jour dans un
 * même relevé donnent "…#1" et "…#2". Réimporter le relevé (ou un relevé qui
 * chevauche) redonne exactement les mêmes empreintes → aucun doublon.
 */
export function withFingerprints<T extends ParsedTx>(txs: T[]): Array<T & { fingerprint: string }> {
  const seen = new Map<string, number>();
  return txs.map((t) => {
    const base = baseFingerprint(t);
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    return { ...t, fingerprint: `${base}#${n}` };
  });
}
