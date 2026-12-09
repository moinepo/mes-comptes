import { HandCoins } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { euros, parseUserAmount } from '../../core/money';
import type { Series } from '../../core/recurring';
import { markAsked, trustSeries } from '../../db/planning';
import { Sheet } from '../components/Sheet';
import { useToast } from '../components/Toast';
import { Button } from '../components/ui';

/** Une seule question, posée une fois : peut-on compter sur cette rentrée chaque mois ? */
export function IncomeQuestion({ series }: { series: Series }) {
  const [open, setOpen] = useState(false);
  const avg = Math.round(series.monthlyAverage / 1000) * 1000; // arrondi à 10 €
  return (
    <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-3.5 rounded-[22px] bg-surface p-4 shadow-soft">
      <div className="flex gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-good-soft text-good">
          <HandCoins size={21} />
        </span>
        <div className="min-w-0">
          <p className="text-[15px] leading-snug font-bold">
            {series.label} : environ {euros(avg)} par mois. Tu peux compter dessus ?
          </p>
          <p className="mt-1 text-[13px] leading-snug text-muted">Si oui, c’est compté dans ce que tu peux dépenser sans risque.</p>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button className="min-h-11 text-[15px]" onClick={() => setOpen(true)}>
          Oui
        </Button>
        <Button variant="soft" className="min-h-11 text-[15px]" onClick={() => markAsked(series.id)}>
          Non, ça varie
        </Button>
      </div>
      <TrustSheet open={open} onClose={() => setOpen(false)} series={series} initialAmount={avg} />
    </motion.section>
  );
}

export function TrustSheet({ open, onClose, series, initialAmount }: { open: boolean; onClose: () => void; series: Series; initialAmount: number }) {
  const [amount, setAmount] = useState(String(Math.round(initialAmount / 100)));
  const [day, setDay] = useState(String(series.day || 1));
  const toast = useToast();
  const cents = parseUserAmount(amount);
  const d = Math.min(31, Math.max(1, Number(day) || 1));
  return (
    <Sheet open={open} onClose={onClose} title={series.label}>
      <p className="mb-4 text-[15px] text-muted">Indique un montant sur lequel tu peux vraiment compter. Mieux vaut un peu moins que trop.</p>
      <label className="mb-1 block text-[14px] font-semibold">Montant par mois</label>
      <div className="relative mb-4">
        <input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.,]/g, ''))} className="tabular min-h-14 w-full rounded-2xl bg-surface-2/70 px-4 text-[22px] font-extrabold outline-none" />
        <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-lg font-bold text-muted">€</span>
      </div>
      <label className="mb-1 block text-[14px] font-semibold">Vers quel jour du mois ?</label>
      <input inputMode="numeric" value={day} onChange={(e) => setDay(e.target.value.replace(/\D/g, '').slice(0, 2))} className="tabular mb-5 min-h-14 w-full rounded-2xl bg-surface-2/70 px-4 text-[22px] font-extrabold outline-none" />
      <Button
        className="mb-2 w-full"
        disabled={!cents}
        onClick={async () => {
          await trustSeries(series, cents!, d);
          toast('C’est noté, c’est compté dans tes prévisions');
          onClose();
        }}
      >
        Enregistrer
      </Button>
    </Sheet>
  );
}
