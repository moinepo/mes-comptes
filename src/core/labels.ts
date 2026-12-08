import { knownMerchant } from './merchants';
import { normalize, titleCase } from './text';

/**
 * Nettoie un libellé bancaire brut.
 *  "CB CARREFOUR 12/11 MARSEILLE"                    → "Carrefour"
 *  "ACHAT CB UBER *EATS HEL 13.10.26\nEUR 40,67 ..."  → "Uber Eats"
 *  "VIREMENT INSTANTANE DE\nM OU MME DUPONT MARIE"    → "Virement de Dupont Marie"
 *  "CARTE X0674 08/11/26 A 21H35\nRETRAIT DAB AIX"    → "Retrait d'espèces"
 *
 * Renvoie aussi `key` : une clé stable du marchand (sert aux règles apprises,
 * aux regroupements et à l'anti-doublons).
 */
export interface CleanResult {
  label: string;
  key: string;
}

const DATE_TOKEN = /\b\d{1,2}[./-]\d{1,2}(?:[./-]\d{2,4})?\b/;
const CARD_NOISE = /\b(CARTE|CB|CARD)\s*(N[O°]?|NUMERO)?\s*X?\*?\d{3,}\b/g;

/** Retire les références, numéros, IBAN, montants qui polluent les libellés. */
function stripNoise(s: string): string {
  return s
    .replace(/\bREFERENCE\s*:?.*$/, '')
    .replace(/\bREF\s*:?\s*\S+/g, '')
    .replace(/\bFR\d{2}[A-Z0-9]{10,}\b/g, '')
    .replace(/\bCOMPTE\b.*$/, '')
    .replace(CARD_NOISE, '')
    .replace(/\bEUR\s*[\d.,]+/g, '')
    .replace(/\S*\/\S*/g, '')
    .replace(/\b[A-F0-9]{16,}\b/g, '')
    .replace(/\b\w*\d\w*\d\w*\b/g, (w) => (w.length >= 6 ? '' : w)) // codes alphanumériques longs
    .replace(/\s+/g, ' ')
    .trim();
}

function keyOf(s: string): string {
  return normalize(s).replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
}

function person(s: string): string {
  return titleCase(
    s
      .replace(/^(M OU MME|MR OU MME|M ET MME|MME OU M|MONSIEUR|MADAME|MLLE|MME|MR|M)\s+/, '')
      .replace(/\b(WERO|LYDIA)\b.*$/, '')
      .replace(/\s+[A-F0-9]{12,}.*$/, '')
      .trim(),
  );
}

export function cleanLabel(raw: string): CleanResult {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => normalize(l))
    .filter(Boolean);
  const first = lines[0] ?? '';
  const rest = lines.slice(1).join(' ');
  const all = lines.join(' ');

  // Retraits d'espèces
  if (/RETRAIT|\bDAB\b|\bGAB\b/.test(all)) return { label: "Retrait d'espèces", key: 'RETRAIT ESPECES' };

  // Virements (La Banque Postale et formats courants)
  const vir = first.match(/^(?:VIREMENT|VIR)(?:\s+SEPA)?(?:\s+INSTANTANE)?(?:\s+(WERO))?(?:\s+(DE|A|POUR|RECU|EMIS|EN VOTRE FAVEUR))?\b\s*(.*)$/);
  if (vir) {
    const wero = !!vir[1];
    const dir = vir[2] ?? '';
    const who = stripNoise(vir[3] || rest);
    const merchant = knownMerchant(all);
    if (merchant && !wero && (merchant === 'CAF' || merchant === 'Bourse' || dir === 'DE' || dir === 'RECU')) {
      return { label: merchant, key: keyOf(merchant) };
    }
    const name = person(who.replace(/\s+(INV|FACTURE)\b.*$/, ''));
    const incoming = dir === 'DE' || dir === 'RECU' || dir === 'EN VOTRE FAVEUR';
    const verb = wero ? (incoming ? 'Wero de' : 'Wero à') : incoming ? 'Virement de' : 'Virement à';
    const label = name ? `${verb} ${name}` : wero ? 'Wero' : 'Virement';
    return { label, key: keyOf(label) };
  }

  // Prélèvements
  const prlv = first.match(/^(?:PRELEVEMENT|PRLV)(?:\s+SEPA)?(?:\s+(?:DE|EUROPEEN))?\s*(.*)$/);
  if (prlv) {
    const body = stripNoise(prlv[1] || rest);
    const merchant = knownMerchant(body || all);
    const label = merchant ?? titleCase(body.split(' ').slice(0, 3).join(' ')) ?? 'Prélèvement';
    return { label: label || 'Prélèvement', key: keyOf(label || 'Prelevement') };
  }

  // Paiements carte : on garde ce qui suit le préfixe, jusqu'à la date
  let body = first
    .replace(/^(ACHAT|PAIEMENT|PAIE|FACTURE)\s+(PAR\s+)?(CB|CARTE)(\s+X?\*?\d+)?\s*/, '')
    .replace(/^(CB|CARTE)(\s+X?\*?\d+)?\s+/, '')
    .replace(/^FACT\s*\d+\s*/, '')
    .replace(/^(SUMUP|SQ|ZETTLE|IZ|PAYPAL|STRIPE|PAYPLUG|LYF)\s*\*\s*/, '');
  const d = body.match(DATE_TOKEN);
  if (d && d.index! > 0) body = body.slice(0, d.index);
  body = stripNoise(body).replace(/\*/g, ' ').replace(/\s+/g, ' ').trim();

  const merchant = knownMerchant(body) ?? (body ? null : knownMerchant(all));
  if (merchant) return { label: merchant, key: keyOf(merchant) };

  const source = body || stripNoise(all);
  const words = source.split(' ').filter((w) => w && !/^\d+$/.test(w)).slice(0, 4);
  const label = titleCase(words.join(' ')) || titleCase(first) || 'Opération';
  return { label, key: keyOf(words.join(' ') || first) };
}
