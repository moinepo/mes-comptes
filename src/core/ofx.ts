import { parseDate } from './dates';
import { parseAmount } from './money';
import type { ParsedStatement, ParsedTx } from './types';

/** Lecture simple des fichiers OFX/QFX (format "Money"), SGML ou XML. */
export function isOfx(text: string): boolean {
  return /<OFX>|OFXHEADER/i.test(text.slice(0, 2000));
}

function tag(block: string, name: string): string | null {
  const m = block.match(new RegExp(`<${name}>([^<\\r\\n]*)`, 'i'));
  return m ? m[1].trim() : null;
}

export function parseOfx(text: string): ParsedStatement {
  const blocks = text.split(/<STMTTRN>/i).slice(1);
  const transactions: ParsedTx[] = [];
  let skipped = 0;
  for (const raw of blocks) {
    const b = raw.split(/<\/STMTTRN>/i)[0];
    const d = tag(b, 'DTPOSTED');
    const date = d ? parseDate(d.slice(0, 8), 'ymd') : null;
    const amount = parseAmount(tag(b, 'TRNAMT') ?? '');
    const name = tag(b, 'NAME') ?? '';
    const memo = tag(b, 'MEMO') ?? '';
    const rawLabel = [name, memo && memo !== name ? memo : ''].filter(Boolean).join('\n');
    if (!date || amount == null || !rawLabel) {
      skipped++;
      continue;
    }
    transactions.push({ date, amount, rawLabel });
  }
  let balance;
  const ledger = text.split(/<LEDGERBAL>/i)[1];
  if (ledger) {
    const amount = parseAmount(tag(ledger, 'BALAMT') ?? '');
    const d = tag(ledger, 'DTASOF');
    const date = d ? parseDate(d.slice(0, 8), 'ymd') : null;
    if (amount != null && date) balance = { amount, date };
  }
  return { format: 'ofx', transactions, balance, skipped };
}
