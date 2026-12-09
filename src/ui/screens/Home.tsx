import { ArrowRight, ChevronRight, CloudUpload, FileUp, HelpCircle, Info, Loader2, PiggyBank, ShoppingBag, Sparkles, Wallet } from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { addDays, dayMonth, lastDayOfMonth, monthKey, todayISO } from '../../core/dates';
import type { Forecast } from '../../core/forecast';
import { euros, formatEUR, parseUserAmount } from '../../core/money';
import { savingsForMonth } from '../../core/savings';
import { setBalance } from '../../db/actions';
import { reclassifyAll } from '../../db/classifier';
import { SETTINGS } from '../../db/db';
import { useApp } from '../AppContext';
import { BuySheet } from '../coach/BuySheet';
import { ExplainSheet } from '../coach/ExplainSheet';
import { IncomeQuestion } from '../coach/IncomeQuestion';
import { Page } from '../components/Layout';
import { Sheet } from '../components/Sheet';
import { useToast } from '../components/Toast';
import { TxRow } from '../components/TxRow';
import { Button, Card, EmptyState, SectionTitle } from '../components/ui';
import { useCoach } from '../hooks/coach';
import { useCatMap, useGuessCount, useSetting, useTransactions } from '../hooks/data';
import { usePullToRefresh } from '../hooks/usePullToRefresh';
import { checkForUpdate } from '../sw';
import { DemoButton } from './Onboarding';

const DAY = 86400000;

export function Home() {
  const txs = useTransactions();
  const cats = useCatMap();
  const coach = useCoach();
  const guesses = useGuessCount();
  const lastBackup = useSetting<number>(SETTINGS.lastBackupAt);
  const { openTx, categorize, remove } = useApp();
  const toast = useToast();
  const nav = useNavigate();
  const [sheet, setSheet] = useState<'buy' | 'explain' | 'balance' | null>(null);

  const { pull, busy } = usePullToRefresh(async () => {
    const [n, updated] = await Promise.all([reclassifyAll(), checkForUpdate()]);
    toast(updated ? 'Nouvelle version installée au prochain lancement' : n ? `${n} opération${n > 1 ? 's' : ''} reclassée${n > 1 ? 's' : ''}` : 'Tout est à jour');
  });

  const today = todayISO();
  const month = monthKey(today);
  const savings = useMemo(() => (txs && coach ? savingsForMonth(txs, cats, month, coach.series) : null), [txs, cats, month, coach]);

  if (txs === undefined || coach === undefined) return null;
  const f = coach.forecast;

  const hour = new Date().getHours();
  const hello = hour < 5 || hour >= 18 ? 'Bonsoir' : 'Salut';
  const dateLabel = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  const backupDue = txs.length > 0 && (!lastBackup || Date.now() - lastBackup > 30 * DAY);

  return (
    <Page>
      <motion.div style={{ height: pull }} className="flex items-end justify-center overflow-hidden text-muted">
        {pull > 0 && <span className="pb-2 text-sm font-semibold">{pull > 70 ? 'Relâche pour actualiser' : 'Tire pour actualiser'}</span>}
      </motion.div>
      {busy && (
        <div className="flex justify-center py-2 text-muted">
          <Loader2 className="animate-spin" size={20} />
        </div>
      )}

      <header className="pt-safe mb-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[14px] font-medium text-muted first-letter:uppercase">{dateLabel}</p>
          <h1 className="text-[26px] font-extrabold tracking-tight">{hello} 👋</h1>
        </div>
        <Link to="/import" aria-label="Importer un relevé" className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-surface shadow-soft active:scale-95">
          <FileUp size={22} />
        </Link>
      </header>

      {txs.length === 0 ? (
        <EmptyState icon={<Wallet size={36} />} title="Importe ton premier relevé" text="Un PDF de La Banque Postale ou un fichier CSV suffit. L’appli classe tout et calcule ce que tu peux dépenser.">
          <Button onClick={() => nav('/import')}>
            <FileUp size={19} /> Importer un relevé
          </Button>
          <DemoButton />
        </EmptyState>
      ) : !f ? (
        <Card className="p-5">
          <h2 className="text-[19px] font-bold">Il manque ton solde</h2>
          <p className="mt-1.5 text-[15px] text-muted">Pour savoir combien tu peux dépenser, l’appli a besoin de ton solde actuel. Regarde ton appli bancaire et recopie-le.</p>
          <Button className="mt-4 w-full" onClick={() => setSheet('balance')}>
            Indiquer mon solde
          </Button>
        </Card>
      ) : (
        <>
          <Hero f={f} onBuy={() => setSheet('buy')} onExplain={() => setSheet('explain')} />
          <Status f={f} />

          {f.staleDays >= 3 && (
            <Link to="/import" className="mt-3 flex items-center gap-3 rounded-[20px] bg-warn-soft p-3.5 active:scale-[0.99]">
              <FileUp className="shrink-0 text-warn" size={22} />
              <span className="min-w-0 flex-1 text-[14px] leading-snug">
                <b>Relevé du {dayMonth(f.dataDate)}.</b> Depuis, on estime ~{euros(f.gapSpending.probable)} de dépenses. Importe un relevé récent pour un calcul exact.
              </span>
              <ChevronRight className="shrink-0 text-warn" size={20} />
            </Link>
          )}

          {coach.questions[0] && <IncomeQuestion key={coach.questions[0].id} series={coach.questions[0]} />}

          {f.late.map((e) => (
            <div key={e.label} className="mt-3 flex gap-3 rounded-[20px] bg-surface p-3.5 shadow-soft">
              <HelpCircle className="mt-0.5 shrink-0 text-warn" size={20} />
              <p className="text-[14px] leading-snug">
                <b>{e.label} n’est pas encore arrivé{e.label.endsWith('e') ? 'e' : ''}</b> ({formatEUR(e.amount)} d’habitude). Tant qu’il n’est pas là, il n’est pas compté dans le « sans risque ».
              </p>
            </div>
          ))}

          <SectionTitle title="À venir sur ton compte" />
          <Card className="px-4 py-1">
            {f.upcoming.filter((e) => e.date <= addDays(today, 31)).length === 0 ? (
              <p className="py-4 text-[15px] text-muted">Rien de prévu ce mois-ci. Ajoute un loyer ou une rentrée dans Réglages › Prévisions.</p>
            ) : (
              f.upcoming
                .filter((e) => e.date <= addDays(today, 31))
                .slice(0, 6)
                .map((e, i) => (
                  <div key={i} className="flex items-center justify-between gap-3 border-b border-line py-3 last:border-0">
                    <div className="min-w-0">
                      <p className="truncate text-[15px] font-semibold">{e.label}</p>
                      <p className="text-[13px] text-muted">
                        {e.late ? 'en retard' : relativeDayFuture(e.date, today)}
                        {e.amount > 0 && (!e.sure || e.late) && ' · pas garanti'}
                      </p>
                    </div>
                    <span className={`tabular shrink-0 font-bold ${e.amount > 0 ? 'text-good' : ''}`}>{formatEUR(e.amount, { sign: e.amount > 0 })}</span>
                  </div>
                ))
            )}
          </Card>

          <EndOfMonth f={f} />

          {savings && savings.total > 0 && (
            <Link to="/bilan" className="mt-3 flex items-center gap-3 rounded-[20px] bg-surface p-4 shadow-soft active:scale-[0.99]">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
                <PiggyBank size={22} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-bold">Tu aurais pu économiser {euros(savings.total)}</span>
                <span className="block truncate text-[13px] text-muted">ce mois-ci · {savings.tips[0].title.toLowerCase()}…</span>
              </span>
              <ChevronRight className="shrink-0 text-muted" />
            </Link>
          )}
        </>
      )}

      {txs.length > 0 && (
        <>
          {(guesses > 0 || backupDue) && (
            <div className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5">
              {guesses > 0 && (
                <Link to="/a-verifier" className="flex shrink-0 items-center gap-1.5 rounded-2xl bg-surface px-3.5 py-2.5 text-[13px] font-bold shadow-soft">
                  <Sparkles size={15} /> {guesses} classement{guesses > 1 ? 's' : ''} à vérifier (facultatif)
                </Link>
              )}
              {backupDue && (
                <Link to="/sauvegarde" className="flex shrink-0 items-center gap-1.5 rounded-2xl bg-surface px-3.5 py-2.5 text-[13px] font-bold shadow-soft">
                  <CloudUpload size={15} /> Pense à sauvegarder
                </Link>
              )}
            </div>
          )}
          <SectionTitle title="Dernières opérations" action={<Link to="/operations" className="text-[14px] font-semibold text-muted">Tout voir</Link>} />
          <Card className="overflow-hidden">
            {txs.slice(0, 5).map((t) => (
              <TxRow key={t.id} tx={t} category={t.categoryId ? cats.get(t.categoryId) : null} onOpen={() => openTx(t)} onDelete={() => remove(t)} onCategorize={() => categorize(t)} />
            ))}
          </Card>
        </>
      )}

      {f && <BuySheet open={sheet === 'buy'} onClose={() => setSheet(null)} forecast={f} />}
      {f && <ExplainSheet open={sheet === 'explain'} onClose={() => setSheet(null)} f={f} />}
      <BalanceSheet open={sheet === 'balance'} onClose={() => setSheet(null)} current={null} />
    </Page>
  );
}

function relativeDayFuture(iso: string, today: string) {
  if (iso === today) return "aujourd'hui";
  if (iso === addDays(today, 1)) return 'demain';
  return `le ${dayMonth(iso)}`;
}

/** La carte principale : combien je peux dépenser, maintenant. */
function Hero({ f, onBuy, onExplain }: { f: Forecast; onBuy: () => void; onExplain: () => void }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-accent to-accent-2 p-5 text-on-accent shadow-lift"
    >
      <span className="absolute -top-16 -right-16 h-48 w-48 rounded-full bg-on-accent/8" aria-hidden />
      <div className="relative flex items-start justify-between gap-2">
        <p className="text-[15px] font-semibold opacity-90">Tu peux dépenser sans risque</p>
        <button onClick={onExplain} className="-mt-1.5 -mr-1.5 grid h-10 w-10 shrink-0 place-items-center rounded-full opacity-80 active:bg-on-accent/10" aria-label="Comment c’est calculé ?">
          <Info size={20} />
        </button>
      </div>
      <p className="tabular relative mt-0.5 text-[48px] leading-none font-extrabold tracking-tight">{euros(f.prudent.safe)}</p>
      <p className="relative mt-2 text-[15px] opacity-90">
        d’ici le {dayMonth(f.horizon)}
        {f.prudent.perDay > 0 && (
          <>
            {' · '}soit <b>{euros(f.prudent.perDay)}/jour</b>
          </>
        )}
      </p>
      {f.extra >= 500 && (
        <button onClick={onExplain} className="relative mt-3 inline-flex items-center gap-1.5 rounded-full bg-on-accent/14 px-3 py-1.5 text-left text-[13px] font-semibold">
          + {euros(f.extra)} si l’argent attendu arrive
        </button>
      )}
      <button onClick={onBuy} className="relative mt-4 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-on-accent text-[16px] font-bold text-accent active:scale-[0.98]">
        <ShoppingBag size={19} /> Puis-je acheter… ?
      </button>
    </motion.section>
  );
}

function Status({ f }: { f: Forecast }) {
  const msg = {
    good: { cls: 'text-good', text: 'Tu es à l’aise. Continue comme ça 👌' },
    tight: {
      cls: 'text-warn',
      text: f.prudent.safe > 0 ? 'Ça passe, mais garde un œil sur tes petites dépenses.' : 'Ça dépend de l’argent attendu : évite les dépenses non nécessaires pour l’instant.',
    },
    bad: { cls: 'text-bad', text: `Attention : ton compte risque de descendre à ${euros(f.prudent.lowest.amount)} le ${dayMonth(f.prudent.lowest.date)}. Limite-toi à l’essentiel.` },
  }[f.status];
  return <p className={`mt-3 px-1 text-[15px] leading-snug font-semibold ${msg.cls}`}>{msg.text}</p>;
}

function EndOfMonth({ f }: { f: Forecast }) {
  const eom = lastDayOfMonth(monthKey(f.timeline.start));
  const ok = f.paceEndOfMonth >= 0;
  return (
    <Card className="mt-3 flex items-center gap-3 p-4">
      <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${ok ? 'bg-good-soft text-good' : 'bg-bad-soft text-bad'}`}>
        <ArrowRight size={21} />
      </span>
      <p className="min-w-0 text-[14px] leading-snug">
        <span className="block text-muted">Si tu continues comme d’habitude</span>
        <b className="text-[15px]">
          {ok ? `il te restera ~${euros(f.paceEndOfMonth)}` : `tu seras à ${euros(f.paceEndOfMonth)}`} le {dayMonth(eom)}
        </b>
      </p>
    </Card>
  );
}

export function BalanceSheet({ open, onClose, current }: { open: boolean; onClose: () => void; current: number | null }) {
  const [v, setV] = useState('');
  const toast = useToast();
  const cents = parseUserAmount(v.replace('-', ''));
  const negative = v.trim().startsWith('-');
  return (
    <Sheet open={open} onClose={onClose} title="Mon solde aujourd'hui">
      <p className="mb-4 text-[15px] text-muted">
        Regarde ton appli bancaire et recopie ton solde. Ensuite, Mes Comptes le tient à jour tout seul avec tes imports et tes saisies.
      </p>
      <input
        autoFocus
        inputMode="text"
        placeholder={current != null ? (current / 100).toFixed(2).replace('.', ',') : '0,00'}
        value={v}
        onChange={(e) => setV(e.target.value.replace(/[^\d.,-]/g, ''))}
        className="tabular mb-4 min-h-[60px] w-full rounded-2xl bg-surface-2/70 px-4 text-center text-3xl font-extrabold outline-none"
        aria-label="Solde en euros"
      />
      <Button
        className="mb-2 w-full"
        disabled={cents == null}
        onClick={async () => {
          await setBalance(negative ? -cents! : cents!, todayISO());
          toast('Solde mis à jour');
          setV('');
          onClose();
        }}
      >
        Enregistrer
      </Button>
    </Sheet>
  );
}

