import { CalendarDays, Coins, CreditCard, NotebookPen } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { findRule, sortRules } from '../../core/categorize';
import { formatDay, todayISO } from '../../core/dates';
import { parseUserAmount } from '../../core/money';
import type { Rule } from '../../core/types';
import { addManual, deleteTransaction } from '../../db/actions';
import { db } from '../../db/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { CategoryIcon } from '../icons';
import { Sheet } from '../components/Sheet';
import { useToast } from '../components/Toast';
import { Button, Segmented } from '../components/ui';
import { useCategoriesByUsage } from '../hooks/data';
import { tap } from '../haptics';

export interface QuickAddPrefill {
  amount?: string;
  label?: string;
  kind?: 'expense' | 'income';
  categoryId?: string;
  payment?: 'card' | 'cash';
}

/** Saisie rapide : montant → catégorie → Ajouter. */
export function QuickAddSheet({ open, prefill, onClose }: { open: boolean; prefill?: QuickAddPrefill; onClose: () => void }) {
  const [kind, setKind] = useState<'expense' | 'income'>('expense');
  const [amount, setAmount] = useState('');
  const [label, setLabel] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [userPicked, setUserPicked] = useState(false);
  const [payment, setPayment] = useState<'card' | 'cash'>('card');
  const [date, setDate] = useState(todayISO());
  const [note, setNote] = useState('');
  const [showNote, setShowNote] = useState(false);
  const amountRef = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const cats = useCategoriesByUsage(kind);
  const rules = useLiveQuery(async () => sortRules(await db.rules.toArray()), []) as Rule[] | undefined;

  useEffect(() => {
    if (!open) return;
    setKind(prefill?.kind ?? 'expense');
    setAmount(prefill?.amount?.replace('.', ',') ?? '');
    setLabel(prefill?.label ?? '');
    setCategoryId(prefill?.categoryId ?? null);
    setUserPicked(!!prefill?.categoryId);
    setPayment(prefill?.payment ?? 'card');
    setDate(todayISO());
    setNote('');
    setShowNote(false);
    const t = setTimeout(() => amountRef.current?.focus(), 350);
    return () => clearTimeout(t);
  }, [open, prefill]);

  // catégorie devinée à partir du libellé, tant que tu n'en as pas choisi une
  const guessed = useMemo(() => {
    if (!label.trim() || !rules) return null;
    return findRule({ label, rawLabel: label, amount: kind === 'expense' ? -1 : 1 }, rules)?.categoryId ?? null;
  }, [label, rules, kind]);
  useEffect(() => {
    if (!userPicked) setCategoryId(guessed);
  }, [guessed, userPicked]);

  const cents = parseUserAmount(amount);
  const valid = !!cents && cents > 0;

  const save = async () => {
    if (!valid) return;
    const cat = cats.find((c) => c.id === categoryId);
    const t = await addManual({
      amount: kind === 'expense' ? -cents : cents,
      label: label.trim() || cat?.name || (kind === 'expense' ? 'Dépense' : 'Revenu'),
      categoryId,
      date,
      note,
      payment,
    });
    tap(12);
    onClose();
    toast('Ajouté', { label: 'Annuler', onClick: () => deleteTransaction(t.id) });
  };

  return (
    <Sheet open={open} onClose={onClose} title="Nouvelle opération">
      <div className="flex flex-col gap-4 pb-2">
        <Segmented
          value={kind}
          onChange={(k) => {
            setKind(k);
            if (!userPicked) setCategoryId(null);
          }}
          options={[
            { value: 'expense', label: 'Dépense' },
            { value: 'income', label: 'Revenu' },
          ]}
        />

        <label className="flex items-baseline justify-center gap-1 py-2">
          <span className="sr-only">Montant</span>
          <span className={`text-4xl font-extrabold ${kind === 'income' ? 'text-good' : ''}`}>{kind === 'expense' ? '−' : '+'}</span>
          <input
            ref={amountRef}
            inputMode="decimal"
            enterKeyHint="next"
            placeholder="0,00"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^\d.,]/g, ''))}
            className={`tabular w-[6.5ch] bg-transparent text-center text-[52px] leading-none font-extrabold tracking-tight outline-none focus-visible:outline-none placeholder:text-line ${kind === 'income' ? 'text-good' : ''}`}
          />
          <span className="text-3xl font-bold text-muted">€</span>
        </label>

        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder={kind === 'expense' ? 'Pour quoi ? (ex. Boulangerie)' : 'De qui ? (ex. Baby-sitting)'}
          className="min-h-[52px] rounded-2xl bg-surface-2/70 px-4 text-[16px] font-medium outline-none placeholder:text-muted focus:ring-2 focus:ring-accent"
          enterKeyHint="done"
        />

        <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-1">
          {cats.map((c) => (
            <motion.button
              key={c.id}
              whileTap={{ scale: 0.94 }}
              onClick={() => {
                tap();
                setUserPicked(true);
                setCategoryId(categoryId === c.id ? null : c.id);
              }}
              className={`flex min-h-11 shrink-0 items-center gap-2 rounded-2xl py-1.5 pr-3.5 pl-1.5 text-[14px] font-semibold transition ${categoryId === c.id ? 'bg-accent text-on-accent' : 'bg-surface-2/70'}`}
            >
              <CategoryIcon category={c} size={30} />
              {c.name}
            </motion.button>
          ))}
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setPayment(payment === 'card' ? 'cash' : 'card')}
            className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-2xl bg-surface-2/70 text-[14px] font-semibold"
            aria-label={`Moyen de paiement : ${payment === 'card' ? 'carte ou virement' : 'espèces'}. Toucher pour changer.`}
          >
            {payment === 'card' ? <CreditCard size={17} /> : <Coins size={17} />}
            {payment === 'card' ? 'Carte' : 'Espèces'}
          </button>
          <label className="relative flex min-h-11 flex-1 items-center justify-center gap-2 rounded-2xl bg-surface-2/70 text-[14px] font-semibold">
            <CalendarDays size={17} />
            {date === todayISO() ? "Aujourd'hui" : formatDay(date)}
            <input type="date" value={date} max={todayISO()} onChange={(e) => e.target.value && setDate(e.target.value)} className="absolute inset-0 opacity-0" aria-label="Date" />
          </label>
          <button onClick={() => setShowNote(!showNote)} className={`flex min-h-11 w-12 items-center justify-center rounded-2xl ${showNote || note ? 'bg-accent-soft' : 'bg-surface-2/70'}`} aria-label="Ajouter une note">
            <NotebookPen size={17} />
          </button>
        </div>
        {showNote && (
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Note (facultatif)"
            rows={2}
            className="rounded-2xl bg-surface-2/70 px-4 py-3 text-[15px] outline-none placeholder:text-muted focus:ring-2 focus:ring-accent"
          />
        )}
        <p className="-mt-1 text-center text-[13px] text-muted">
          {payment === 'card'
            ? 'Elle sera fusionnée automatiquement quand elle apparaîtra dans ton relevé.'
            : 'Les espèces comptent dans tes dépenses, pas dans ton solde bancaire.'}
        </p>
        <Button onClick={save} disabled={!valid}>
          Ajouter
        </Button>
      </div>
    </Sheet>
  );
}
