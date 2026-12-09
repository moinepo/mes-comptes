import type { Category, Transaction } from '../../core/types';
import { correctCategory } from '../../db/actions';
import { CategoryGrid } from '../components/CategoryGrid';
import { Sheet } from '../components/Sheet';
import { useToast } from '../components/Toast';
import { Amount } from '../components/ui';
import { useCategoriesByUsage } from '../hooks/data';
import { tap } from '../haptics';

/**
 * Corriger une catégorie : un seul geste. L'appli retient le choix pour ce marchand
 * et reclasse les opérations semblables. « Annuler » remet tout comme avant.
 */
export function CategorizeSheet({ tx, onClose }: { tx: Transaction | null; onClose: () => void }) {
  const kind = tx && tx.amount > 0 ? 'income' : 'expense';
  const cats = useCategoriesByUsage(kind);
  const toast = useToast();

  const pick = async (c: Category) => {
    if (!tx) return;
    tap();
    onClose();
    const r = await correctCategory(tx, c.id);
    const msg = r.learned
      ? r.updated > 0
        ? `${c.name} · retenu, ${r.updated} autre${r.updated > 1 ? 's' : ''} aussi`
        : `${c.name} · retenu pour la suite`
      : `Classé en ${c.name}`;
    toast(msg, { label: 'Annuler', onClick: () => r.undo() });
  };

  return (
    <Sheet open={!!tx} onClose={onClose} title="Quelle catégorie ?">
      {tx && (
        <>
          <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl bg-surface-2/60 px-4 py-3">
            <span className="min-w-0 truncate font-semibold">{tx.label}</span>
            <Amount cents={tx.amount} />
          </div>
          <CategoryGrid categories={cats} selected={tx.categoryId} onPick={pick} />
          <p className="mt-4 mb-2 text-center text-[13px] text-muted">L’appli s’en souviendra pour les prochaines fois.</p>
        </>
      )}
    </Sheet>
  );
}
