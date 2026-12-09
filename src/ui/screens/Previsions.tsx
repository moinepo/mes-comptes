import { CalendarPlus, Info } from 'lucide-react';
import { useEffect, useState } from 'react';
import { dayMonth, todayISO } from '../../core/dates';
import { euros, formatEUR, parseUserAmount } from '../../core/money';
import type { Series } from '../../core/recurring';
import type { Planned } from '../../core/types';
import { deletePlanned, markAsked, resetSeries, savePlanned, setIgnored } from '../../db/planning';
import { Page } from '../components/Layout';
import { Sheet } from '../components/Sheet';
import { useToast } from '../components/Toast';
import { Button, Card, ScreenHeader, SectionTitle, Segmented } from '../components/ui';
import { useCoach } from '../hooks/coach';

type Edit = { series?: Series; planned?: Planned; kind?: 'income' | 'expense' } | null;

/** Ce que le coach attend : rentrées et charges détectées, et ce que tu as ajouté. */
export function Previsions() {
  const coach = useCoach();
  const [edit, setEdit] = useState<Edit>(null);
  if (!coach) return null;
  const { series, planned, ignored } = coach;
  const override = (s: Series) => planned.find((p) => p.seriesId === s.id);
  const incomes = series.filter((s) => s.kind === 'income');
  const charges = series.filter((s) => s.kind === 'expense');
  const own = planned.filter((p) => !p.seriesId);

  const row = (s: Series) => {
    const o = override(s);
    const isIgnored = ignored.includes(s.id);
    const sure = o ? o.sure : s.cadence === 'monthly' && s.sure;
    const amount = o ? o.amount : s.cadence === 'monthly' ? s.amount : s.monthlyAverage;
    const day = o?.day ?? s.day;
    const sub = isIgnored
      ? 'ignoré'
      : o || s.cadence === 'monthly'
        ? `chaque mois vers le ${day}${s.kind === 'income' ? (sure ? ' · compté' : ' · pas garanti') : ''}`
        : `irrégulier · ~${euros(s.monthlyAverage)}/mois · pas compté dans le « sans risque »`;
    return (
      <button key={s.id} onClick={() => setEdit({ series: s })} className={`flex min-h-[60px] w-full items-center gap-3 border-b border-line px-4 py-3 text-left last:border-0 active:bg-surface-2 ${isIgnored ? 'opacity-50' : ''}`}>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-semibold">{s.label}</span>
          <span className="block text-[13px] text-muted">{sub}</span>
        </span>
        <span className={`tabular shrink-0 font-bold ${amount > 0 ? 'text-good' : ''}`}>{formatEUR(amount, { sign: amount > 0 })}</span>
      </button>
    );
  };

  return (
    <Page>
      <ScreenHeader back title="Prévisions" subtitle="Ce que le coach attend sur ton compte. Touche une ligne pour la corriger." />

      <SectionTitle title="Rentrées" />
      <Card className="overflow-hidden">{incomes.length ? incomes.map(row) : <p className="p-4 text-[15px] text-muted">Aucune rentrée régulière repérée pour l’instant.</p>}</Card>

      <SectionTitle title="Charges fixes" />
      <Card className="overflow-hidden">{charges.length ? charges.map(row) : <p className="p-4 text-[15px] text-muted">Aucun abonnement ni loyer repéré.</p>}</Card>

      <SectionTitle title="Ajoutés par toi" />
      <Card className="overflow-hidden">
        {own.map((p) => (
          <button key={p.id} onClick={() => setEdit({ planned: p })} className="flex min-h-[60px] w-full items-center gap-3 border-b border-line px-4 py-3 text-left active:bg-surface-2">
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[15px] font-semibold">{p.label}</span>
              <span className="block text-[13px] text-muted">
                {p.frequency === 'monthly' ? `chaque mois vers le ${p.day}` : `le ${dayMonth(p.date!)}`}
                {p.amount > 0 && !p.sure && ' · pas garanti'}
              </span>
            </span>
            <span className={`tabular shrink-0 font-bold ${p.amount > 0 ? 'text-good' : ''}`}>{formatEUR(p.amount, { sign: p.amount > 0 })}</span>
          </button>
        ))}
        <button onClick={() => setEdit({ kind: 'expense' })} className="flex min-h-[56px] w-full items-center gap-3 px-4 py-3 text-left font-semibold text-accent active:bg-surface-2">
          <CalendarPlus size={20} /> Ajouter (loyer, remboursement, rentrée…)
        </button>
      </Card>

      <p className="mt-4 flex gap-2 px-1 text-[13px] leading-relaxed text-muted">
        <Info size={15} className="mt-0.5 shrink-0" /> Les rentrées et charges sont repérées automatiquement dans tes relevés. Ce que tu modifies ici passe avant.
      </p>

      <EditSheet edit={edit} onClose={() => setEdit(null)} ignored={ignored} override={edit?.series ? override(edit.series) : undefined} />
    </Page>
  );
}

function EditSheet({ edit, onClose, ignored, override }: { edit: Edit; onClose: () => void; ignored: string[]; override?: Planned }) {
  const toast = useToast();
  const s = edit?.series;
  const p = edit?.planned ?? override;
  const [kind, setKind] = useState<'income' | 'expense'>('expense');
  const [label, setLabel] = useState('');
  const [amount, setAmount] = useState('');
  const [freq, setFreq] = useState<'monthly' | 'once'>('monthly');
  const [day, setDay] = useState('');
  const [date, setDate] = useState(todayISO());
  const [sure, setSure] = useState(true);

  useEffect(() => {
    if (!edit) return;
    const base = p?.amount ?? (s ? (s.cadence === 'monthly' ? s.amount : s.monthlyAverage) : 0);
    setKind(s ? s.kind : base > 0 ? 'income' : edit.kind ?? 'expense');
    setLabel(p?.label ?? s?.label ?? '');
    setAmount(base ? String(Math.abs(base) / 100).replace('.', ',') : '');
    setFreq(p?.frequency ?? 'monthly');
    setDay(String(p?.day ?? s?.day ?? 1));
    setDate(p?.date ?? todayISO());
    setSure(p ? p.sure : s ? s.cadence === 'monthly' && s.sure : true);
  }, [edit]); // eslint-disable-line react-hooks/exhaustive-deps

  const cents = parseUserAmount(amount);
  const d = Math.min(31, Math.max(1, Number(day) || 1));
  const isIgnored = !!s && ignored.includes(s.id);

  const save = async () => {
    if (!cents) return;
    const signed = kind === 'income' ? cents : -cents;
    await savePlanned({
      id: p?.id,
      label: label.trim() || (kind === 'income' ? 'Rentrée' : 'Dépense prévue'),
      amount: signed,
      frequency: s ? 'monthly' : freq,
      day: freq === 'monthly' || s ? d : undefined,
      date: !s && freq === 'once' ? date : undefined,
      sure: kind === 'expense' ? true : sure,
      categoryId: s?.categoryId ?? p?.categoryId ?? null,
      seriesId: s?.id,
    });
    if (s) await markAsked(s.id);
    toast('Prévision enregistrée');
    onClose();
  };

  return (
    <Sheet open={!!edit} onClose={onClose} title={s ? s.label : p ? 'Modifier' : 'Ajouter une prévision'}>
      {!s && (
        <>
          <Segmented<'income' | 'expense'>
            value={kind}
            onChange={setKind}
            options={[
              { value: 'expense', label: 'Dépense' },
              { value: 'income', label: 'Rentrée' },
            ]}
          />
          <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder={kind === 'income' ? 'ex. Job étudiant' : 'ex. Loyer'} className="mt-3 min-h-14 w-full rounded-2xl bg-surface-2/70 px-4 text-[17px] font-semibold outline-none" aria-label="Nom" />
        </>
      )}
      {s && s.cadence !== 'monthly' && !override && (
        <p className="mb-3 text-[15px] text-muted">
          Ces virements arrivent à des dates variables (~{euros(s.monthlyAverage)}/mois en moyenne). Si tu peux compter sur un montant chaque mois, indique-le : il sera compté dans le « sans risque ».
        </p>
      )}
      <label className="mt-3 mb-1 block text-[14px] font-semibold">Montant {s || freq === 'monthly' ? 'par mois' : ''}</label>
      <div className="relative">
        <input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.,]/g, ''))} className="tabular min-h-14 w-full rounded-2xl bg-surface-2/70 px-4 text-[22px] font-extrabold outline-none" aria-label="Montant" />
        <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-lg font-bold text-muted">€</span>
      </div>
      {!s && (
        <div className="mt-3">
          <Segmented<'monthly' | 'once'>
            value={freq}
            onChange={setFreq}
            options={[
              { value: 'monthly', label: 'Chaque mois' },
              { value: 'once', label: 'Une seule fois' },
            ]}
          />
        </div>
      )}
      {s || freq === 'monthly' ? (
        <>
          <label className="mt-3 mb-1 block text-[14px] font-semibold">Vers quel jour du mois ?</label>
          <input inputMode="numeric" value={day} onChange={(e) => setDay(e.target.value.replace(/\D/g, '').slice(0, 2))} className="tabular min-h-14 w-full rounded-2xl bg-surface-2/70 px-4 text-[22px] font-extrabold outline-none" aria-label="Jour du mois" />
        </>
      ) : (
        <>
          <label className="mt-3 mb-1 block text-[14px] font-semibold">Date</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="min-h-14 w-full rounded-2xl bg-surface-2/70 px-4 text-[17px] font-semibold outline-none" aria-label="Date" />
        </>
      )}
      {kind === 'income' && (
        <label className="mt-4 flex min-h-[56px] items-center gap-3 rounded-2xl bg-surface-2/50 px-4">
          <span className="flex-1 text-[14px]">
            <b className="block">Je peux compter dessus</b>
            <span className="text-muted">compté dans le « sans risque »</span>
          </span>
          <input type="checkbox" checked={sure} onChange={(e) => setSure(e.target.checked)} className="h-6 w-6 accent-[var(--accent)]" />
        </label>
      )}
      <Button className="mt-5 w-full" disabled={!cents} onClick={save}>
        Enregistrer
      </Button>
      <div className="mt-2 mb-2 flex flex-col">
        {s && override && (
          <Button
            variant="ghost"
            onClick={async () => {
              await resetSeries(s.id);
              toast('Retour au calcul automatique');
              onClose();
            }}
          >
            Revenir au calcul automatique
          </Button>
        )}
        {s && (
          <Button
            variant="ghost"
            className="text-muted"
            onClick={async () => {
              await setIgnored(s.id, !isIgnored);
              toast(isIgnored ? 'De nouveau compté' : 'Ignoré dans les prévisions');
              onClose();
            }}
          >
            {isIgnored ? 'Le compter à nouveau' : 'Ne plus en tenir compte'}
          </Button>
        )}
        {edit?.planned && (
          <Button
            variant="ghost"
            className="text-bad"
            onClick={async () => {
              await deletePlanned(edit.planned!.id);
              toast('Prévision supprimée');
              onClose();
            }}
          >
            Supprimer
          </Button>
        )}
      </div>
    </Sheet>
  );
}
