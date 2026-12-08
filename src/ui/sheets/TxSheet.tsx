import { ChevronRight, Clock, Coins, FileText, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { formatDay } from '../../core/dates';
import type { Category, Transaction } from '../../core/types';
import { updateTransaction } from '../../db/actions';
import { CategoryIcon } from '../icons';
import { Sheet } from '../components/Sheet';
import { Amount, Button } from '../components/ui';

/** Détail d'une opération : renommer, changer la catégorie, noter, supprimer. */
export function TxSheet({
  tx,
  category,
  onClose,
  onCategorize,
  onDelete,
}: {
  tx: Transaction | null;
  category?: Category | null;
  onClose: () => void;
  onCategorize: (t: Transaction) => void;
  onDelete: (t: Transaction) => void;
}) {
  const [label, setLabel] = useState('');
  const [note, setNote] = useState('');
  useEffect(() => {
    setLabel(tx?.label ?? '');
    setNote(tx?.note ?? '');
  }, [tx?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const saveText = () => {
    if (!tx) return;
    const patch: Partial<Transaction> = {};
    if (label.trim() && label.trim() !== tx.label) patch.label = label.trim();
    if ((note.trim() || undefined) !== tx.note) patch.note = note.trim() || undefined;
    if (Object.keys(patch).length) updateTransaction(tx.id, patch);
  };

  const status = !tx
    ? ''
    : tx.payment === 'cash'
      ? 'Payé en espèces'
      : tx.status === 'pending'
        ? 'Saisie à la main · en attente du relevé'
        : tx.reconciledManual
          ? 'Saisie à la main, retrouvée dans le relevé'
          : 'Importée depuis ton relevé';

  return (
    <Sheet
      open={!!tx}
      onClose={() => {
        saveText();
        onClose();
      }}
    >
      {tx && (
        <div className="flex flex-col gap-4 pb-2">
          <div className="flex flex-col items-center pt-2 pb-1 text-center">
            <CategoryIcon category={category} size={56} />
            <Amount cents={tx.amount} className="mt-3 text-[40px] tracking-tight" />
            <input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              onBlur={saveText}
              aria-label="Libellé"
              className="mt-1 w-full rounded-xl bg-transparent text-center text-lg font-bold outline-none focus:bg-surface-2/70"
            />
            <span className="text-[14px] text-muted">{formatDay(tx.date, true)}</span>
          </div>

          <button onClick={() => onCategorize(tx)} className="flex min-h-[60px] items-center gap-3 rounded-2xl bg-surface-2/70 px-4 text-left">
            <span className="flex-1">
              <span className="block text-[13px] text-muted">Catégorie</span>
              <span className={`block font-bold ${category ? '' : 'text-warn'}`}>{category?.name ?? 'À classer'}</span>
            </span>
            <ChevronRight className="text-muted" size={20} />
          </button>

          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onBlur={saveText}
            placeholder="Ajouter une note…"
            rows={2}
            className="rounded-2xl bg-surface-2/70 px-4 py-3 text-[15px] outline-none placeholder:text-muted focus:ring-2 focus:ring-accent"
          />

          <div className="flex items-start gap-2.5 px-1 text-[13px] text-muted">
            {tx.payment === 'cash' ? <Coins size={16} /> : tx.status === 'pending' ? <Clock size={16} /> : <FileText size={16} />}
            <div>
              <p className="font-semibold">{status}</p>
              {tx.source === 'import' && <p className="mt-0.5 break-words whitespace-pre-line opacity-80">{tx.rawLabel}</p>}
            </div>
          </div>

          <Button variant="danger" onClick={() => onDelete(tx)}>
            <Trash2 size={18} /> Supprimer
          </Button>
        </div>
      )}
    </Sheet>
  );
}
