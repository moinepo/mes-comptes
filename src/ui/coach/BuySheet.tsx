import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, CircleAlert, Clock, XCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { dayMonth } from '../../core/dates';
import { canIBuy, type Forecast } from '../../core/forecast';
import { euros, parseUserAmount } from '../../core/money';
import { useApp } from '../AppContext';
import { Sheet } from '../components/Sheet';
import { Button } from '../components/ui';

const QUICK = [10, 20, 50, 100];

const join = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} et ${xs[xs.length - 1]}`);

/** « Puis-je acheter… ? » : on tape un prix, la réponse s'affiche tout de suite. */
export function BuySheet({ open, onClose, forecast }: { open: boolean; onClose: () => void; forecast: Forecast }) {
  const [v, setV] = useState('');
  const { openQuickAdd } = useApp();
  useEffect(() => {
    if (open) setV('');
  }, [open]);
  const price = parseUserAmount(v) ?? 0;
  const verdict = useMemo(() => (price > 0 ? canIBuy(forecast, price) : null), [forecast, price]);

  const view = verdict && {
    yes: {
      tone: 'good',
      icon: <CheckCircle2 size={26} />,
      title: 'Oui, vas-y',
      text: `Il te restera ${euros(verdict.leftPrudent)} à dépenser jusqu’au ${dayMonth(forecast.horizon)}, soit ${euros(verdict.leftPerDay)} par jour.`,
    },
    tight: {
      tone: 'warn',
      icon: <CircleAlert size={26} />,
      title: 'Oui, mais ça serre',
      text: `Il ne te restera que ${euros(verdict.leftPrudent)} jusqu’au ${dayMonth(forecast.horizon)}${verdict.leftPerDay > 0 ? `, soit ${euros(verdict.leftPerDay)} par jour` : ''}.`,
    },
    maybe: {
      tone: 'warn',
      icon: <Clock size={26} />,
      title: 'Seulement si l’argent attendu arrive',
      text: `Ça passe si ${join(verdict.dependsOn)} ${verdict.dependsOn.length > 1 ? 'arrivent' : 'arrive'} comme d’habitude. Sinon, ton compte passerait sous ton coussin de sécurité.${
        verdict.safeFrom ? ` Sans aucun risque à partir du ${dayMonth(verdict.safeFrom)}.` : ''
      }`,
    },
    no: {
      tone: 'bad',
      icon: <XCircle size={26} />,
      title: 'Pas maintenant',
      text: verdict.safeFrom
        ? `Ça passe sans risque à partir du ${dayMonth(verdict.safeFrom)}${verdict.probableFrom && verdict.probableFrom < verdict.safeFrom ? ` (peut-être dès le ${dayMonth(verdict.probableFrom)} si l’argent attendu arrive)` : ''}.`
        : 'C’est plus que ce que tu peux te permettre dans les mois qui viennent. Mets de côté un peu chaque mois.',
    },
  }[verdict.answer];
  const toneCls = { good: 'bg-good-soft text-good', warn: 'bg-warn-soft text-warn', bad: 'bg-bad-soft text-bad' } as const;

  return (
    <Sheet open={open} onClose={onClose} title="Puis-je acheter… ?">
      <p className="mb-3 text-[15px] text-muted">Tape le prix, la réponse tient compte de tout ce qui doit encore passer sur ton compte.</p>
      <div className="relative mb-3">
        <input
          autoFocus
          inputMode="decimal"
          placeholder="0"
          value={v}
          onChange={(e) => setV(e.target.value.replace(/[^\d.,]/g, ''))}
          className="tabular min-h-[68px] w-full rounded-2xl bg-surface-2/70 px-4 pr-12 text-center text-[38px] font-extrabold outline-none"
          aria-label="Prix en euros"
        />
        <span className="pointer-events-none absolute top-1/2 right-5 -translate-y-1/2 text-2xl font-bold text-muted">€</span>
      </div>
      <div className="mb-4 grid grid-cols-4 gap-2">
        {QUICK.map((q) => (
          <button key={q} onClick={() => setV(String(q))} className="min-h-11 rounded-xl bg-surface-2/70 text-[15px] font-bold active:scale-95">
            {q} €
          </button>
        ))}
      </div>

      <AnimatePresence mode="popLayout" initial={false}>
        {verdict && view ? (
          <motion.div key={verdict.answer} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={`rounded-2xl p-4 ${toneCls[view.tone as keyof typeof toneCls]}`} aria-live="polite">
            <div className="flex items-center gap-2.5">
              {view.icon}
              <h3 className="text-[19px] font-extrabold tracking-tight">{view.title}</h3>
            </div>
            <p className="mt-2 text-[15px] leading-relaxed text-text">{view.text}</p>
            {verdict.daysOfFun != null && verdict.daysOfFun >= 2 && (
              <p className="mt-2 text-[14px] text-muted">C’est l’équivalent de {verdict.daysOfFun} jours de tes petits plaisirs habituels.</p>
            )}
          </motion.div>
        ) : (
          <motion.p key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-2xl bg-surface-2/50 p-4 text-center text-[15px] text-muted">
            Tu peux dépenser <b className="text-text">{euros(forecast.prudent.safe)}</b> sans risque d’ici le {dayMonth(forecast.horizon)}.
          </motion.p>
        )}
      </AnimatePresence>

      {verdict && (verdict.answer === 'yes' || verdict.answer === 'tight') && (
        <Button
          variant="soft"
          className="mt-3 w-full"
          onClick={() => {
            onClose();
            openQuickAdd({ amount: (price / 100).toFixed(2).replace('.', ',').replace(',00', '') });
          }}
        >
          Je l’achète : l’ajouter à mes dépenses
        </Button>
      )}
      <div className="h-3" />
    </Sheet>
  );
}
