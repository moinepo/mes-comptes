import { animate, motion, useMotionValue, useTransform, type PanInfo } from 'motion/react';
import { Clock, Coins, Tag, Trash2 } from 'lucide-react';
import { relativeDay } from '../../core/dates';
import type { Category, Transaction } from '../../core/types';
import { tap } from '../haptics';
import { CategoryIcon } from '../icons';
import { Amount } from './ui';

const LIMIT = 96;

/**
 * Ligne d'opération. Glisser vers la gauche : supprimer. Vers la droite : changer de catégorie.
 */
export function TxRow({
  tx,
  category,
  onOpen,
  onDelete,
  onCategorize,
  showDate = true,
}: {
  tx: Transaction;
  category?: Category | null;
  onOpen: () => void;
  onDelete: () => void;
  onCategorize: () => void;
  showDate?: boolean;
}) {
  const x = useMotionValue(0);
  const leftOpacity = useTransform(x, [0, 40, LIMIT], [0, 0.6, 1]);
  const rightOpacity = useTransform(x, [-LIMIT, -40, 0], [1, 0.6, 0]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -LIMIT) {
      tap(15);
      animate(x, -window.innerWidth, { duration: 0.2 }).then(onDelete);
      return;
    }
    if (info.offset.x > LIMIT) {
      tap();
      onCategorize();
    }
    animate(x, 0, { type: 'spring', damping: 30, stiffness: 400 });
  };

  const sub = [category?.name ?? 'À classer', showDate ? relativeDay(tx.date) : null].filter(Boolean).join(' · ');

  return (
    <div className="relative overflow-hidden border-b border-line last:border-0">
      <motion.div style={{ opacity: leftOpacity }} className="absolute inset-0 flex items-center bg-accent-soft pl-5 text-accent">
        <Tag size={20} /> <span className="ml-2 text-sm font-bold">Catégorie</span>
      </motion.div>
      <motion.div style={{ opacity: rightOpacity }} className="absolute inset-0 flex items-center justify-end bg-bad-soft pr-5 text-bad">
        <span className="mr-2 text-sm font-bold">Supprimer</span> <Trash2 size={20} />
      </motion.div>
      <motion.button
        style={{ x }}
        drag="x"
        dragDirectionLock
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.5}
        onDragEnd={onDragEnd}
        onClick={onOpen}
        className="relative flex min-h-[64px] w-full items-center gap-3 bg-surface px-4 py-2.5 text-left"
      >
        <CategoryIcon category={category} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-semibold">{tx.label}</span>
          <span className={`flex items-center gap-1 truncate text-[13px] ${category ? 'text-muted' : 'font-semibold text-warn'}`}>
            {tx.status === 'pending' && <Clock size={12} className="shrink-0" aria-label="En attente du relevé" />}
            {tx.payment === 'cash' && <Coins size={12} className="shrink-0" aria-label="Espèces" />}
            {sub}
          </span>
        </span>
        <Amount cents={tx.amount} className="text-[15px]" />
      </motion.button>
    </div>
  );
}
