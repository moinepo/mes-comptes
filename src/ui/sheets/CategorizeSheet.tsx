import { Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Category, Transaction } from '../../core/types';
import { learnRule, setCategory, similarCount } from '../../db/actions';
import { db } from '../../db/db';
import { CategoryGrid } from '../components/CategoryGrid';
import { Sheet } from '../components/Sheet';
import { useToast } from '../components/Toast';
import { Amount, Button } from '../components/ui';
import { useCategoriesByUsage } from '../hooks/data';
import { tap } from '../haptics';

/**
 * Choisir une catégorie, puis (apprentissage) proposer de retenir ce choix
 * pour les prochaines opérations du même marchand.
 */
export function CategorizeSheet({ tx, onClose }: { tx: Transaction | null; onClose: () => void }) {
  const [learn, setLearn] = useState<{ cat: Category; similar: number } | null>(null);
  const kind = tx && tx.amount > 0 ? 'income' : 'expense';
  const cats = useCategoriesByUsage(kind);
  const toast = useToast();

  useEffect(() => setLearn(null), [tx?.id]);

  const pick = async (c: Category) => {
    if (!tx) return;
    tap();
    await setCategory(tx.id, c.id);
    // déjà une règle perso identique ? inutile de redemander
    const known = await db.rules.filter((r) => r.origin === 'user' && r.pattern === tx.key && r.categoryId === c.id).count();
    if (known || !tx.key) {
      toast(`Classé en ${c.name}`);
      onClose();
      return;
    }
    setLearn({ cat: c, similar: await similarCount(tx, c.id) });
  };

  const always = async () => {
    if (!tx || !learn) return;
    const { updated } = await learnRule({ ...tx, categoryId: learn.cat.id }, learn.cat.id);
    tap(12);
    toast(updated ? `Règle créée · ${updated} autre${updated > 1 ? 's' : ''} opération${updated > 1 ? 's' : ''} reclassée${updated > 1 ? 's' : ''}` : 'Règle créée pour les prochaines fois');
    onClose();
  };

  return (
    <Sheet open={!!tx} onClose={onClose} title={learn ? 'Et les prochaines fois ?' : 'Choisis une catégorie'}>
      {tx && !learn && (
        <>
          <div className="mb-4 flex items-center justify-between rounded-2xl bg-surface-2/60 px-4 py-3">
            <span className="truncate pr-3 font-semibold">{tx.label}</span>
            <Amount cents={tx.amount} />
          </div>
          <CategoryGrid categories={cats} selected={tx.categoryId} onPick={pick} />
          <div className="h-4" />
        </>
      )}
      {tx && learn && (
        <div className="pb-2">
          <div className="mb-5 flex gap-3 rounded-2xl bg-accent-soft p-4">
            <Sparkles className="mt-0.5 shrink-0 text-accent" size={20} />
            <p className="text-[15px] leading-relaxed">
              Classer automatiquement <b>« {tx.label} »</b> en <b>{learn.cat.name}</b> à chaque import ?
              {learn.similar > 0 && (
                <span className="mt-1 block text-muted">
                  {learn.similar} opération{learn.similar > 1 ? 's' : ''} déjà importée{learn.similar > 1 ? 's' : ''} {learn.similar > 1 ? 'seront reclassées' : 'sera reclassée'} aussi.
                </span>
              )}
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <Button onClick={always}>Oui, toujours</Button>
            <Button
              variant="soft"
              onClick={() => {
                toast(`Classé en ${learn.cat.name}`);
                onClose();
              }}
            >
              Juste cette fois
            </Button>
          </div>
        </div>
      )}
    </Sheet>
  );
}
