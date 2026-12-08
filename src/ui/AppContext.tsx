import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import type { Transaction } from '../core/types';
import { deleteTransaction, restoreTransaction } from '../db/actions';
import { db } from '../db/db';
import { useToast } from './components/Toast';
import { useCatMap } from './hooks/data';
import { CategorizeSheet } from './sheets/CategorizeSheet';
import { QuickAddSheet, type QuickAddPrefill } from './sheets/QuickAddSheet';
import { TxSheet } from './sheets/TxSheet';

interface AppActions {
  openQuickAdd: (prefill?: QuickAddPrefill) => void;
  openTx: (t: Transaction) => void;
  categorize: (t: Transaction) => void;
  remove: (t: Transaction) => void;
}

const Ctx = createContext<AppActions>(null!);
export const useApp = () => useContext(Ctx);

/** Les feuilles partagées par tous les écrans (saisie rapide, détail, catégorie). */
export function AppProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  const cats = useCatMap();
  const [quick, setQuick] = useState<{ open: boolean; prefill?: QuickAddPrefill }>({ open: false });
  const [txId, setTxId] = useState<string | null>(null);
  const [catTxId, setCatTxId] = useState<string | null>(null);
  const tx = useLiveQuery(() => (txId ? db.transactions.get(txId) : undefined), [txId]) ?? null;
  const catTx = useLiveQuery(() => (catTxId ? db.transactions.get(catTxId) : undefined), [catTxId]) ?? null;

  const remove = useCallback(
    async (t: Transaction) => {
      await deleteTransaction(t.id);
      setTxId(null);
      toast('Opération supprimée', { label: 'Annuler', onClick: () => restoreTransaction(t) });
    },
    [toast],
  );

  const actions = useMemo<AppActions>(
    () => ({
      openQuickAdd: (prefill) => setQuick({ open: true, prefill }),
      openTx: (t) => setTxId(t.id),
      categorize: (t) => setCatTxId(t.id),
      remove,
    }),
    [remove],
  );

  return (
    <Ctx.Provider value={actions}>
      {children}
      <QuickAddSheet open={quick.open} prefill={quick.prefill} onClose={() => setQuick({ open: false })} />
      <TxSheet
        tx={tx}
        category={tx?.categoryId ? cats.get(tx.categoryId) : null}
        onClose={() => setTxId(null)}
        onCategorize={(t) => setCatTxId(t.id)}
        onDelete={remove}
      />
      <CategorizeSheet tx={catTxId ? catTx : null} onClose={() => setCatTxId(null)} />
    </Ctx.Provider>
  );
}
