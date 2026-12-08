import { motion } from 'motion/react';
import type { Category } from '../../core/types';
import { CategoryIcon } from '../icons';

export function CategoryGrid({ categories, selected, onPick }: { categories: Category[]; selected?: string | null; onPick: (c: Category) => void }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {categories.map((c, i) => (
        <motion.button
          key={c.id}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: Math.min(i * 0.015, 0.2) }}
          onClick={() => onPick(c)}
          className={`flex min-h-[84px] flex-col items-center justify-center gap-1.5 rounded-2xl p-1.5 transition active:scale-95 ${selected === c.id ? 'bg-accent-soft ring-2 ring-accent' : 'bg-surface-2/60'}`}
        >
          <CategoryIcon category={c} size={38} />
          <span className="w-full truncate text-center text-[12px] font-semibold">{c.name}</span>
        </motion.button>
      ))}
    </div>
  );
}
