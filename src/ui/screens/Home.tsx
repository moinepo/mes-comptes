import { ChevronRight, CloudUpload, FileUp, Loader2, Sparkles, Wallet } from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { formatDay, lastDayOfMonth, monthKey, monthNameFromKey, todayISO } from '../../core/dates';
import { formatEUR, parseUserAmount } from '../../core/money';
import { currentBalance, summarizeMonth } from '../../core/stats';
import { reapplyRules, setBalance } from '../../db/actions';
import { SETTINGS } from '../../db/db';
import { useApp } from '../AppContext';
import { Page } from '../components/Layout';
import { Sheet } from '../components/Sheet';
import { useToast } from '../components/Toast';
import { TxRow } from '../components/TxRow';
import { Bar, Button, Card, EmptyState, SectionTitle } from '../components/ui';
import { useBalance, useCatMap, useSetting, useTransactions, useUncategorizedCount } from '../hooks/data';
import { usePullToRefresh } from '../hooks/usePullToRefresh';
import { checkForUpdate } from '../sw';
import { DemoButton } from './Onboarding';

const DAY = 86400000;

export function Home() {
  const txs = useTransactions();
  const cats = useCatMap();
  const balance = useBalance();
  const toClassify = useUncategorizedCount();
  const lastImport = useSetting<number>(SETTINGS.lastImportAt);
  const lastBackup = useSetting<number>(SETTINGS.lastBackupAt);
  const { openTx, categorize, remove } = useApp();
  const toast = useToast();
  const nav = useNavigate();
  const [editBalance, setEditBalance] = useState(false);

  const { pull, busy } = usePullToRefresh(async () => {
    const [n, updated] = await Promise.all([reapplyRules(), checkForUpdate()]);
    toast(updated ? 'Nouvelle version installée au prochain lancement' : n ? `${n} opération${n > 1 ? 's' : ''} reclassée${n > 1 ? 's' : ''}` : 'Tout est à jour');
  });

  const today = todayISO();
  const month = monthKey(today);
  const sum = useMemo(() => summarizeMonth(txs ?? [], month, cats), [txs, month, cats]);
  const solde = useMemo(() => currentBalance(balance, txs ?? []), [balance, txs]);
  const pending = (txs ?? []).filter((t) => t.status === 'pending').length;
  const topCats = [...sum.byCategory.entries()].filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const maxCat = topCats[0]?.[1] ?? 1;
  const dayOfMonth = Number(today.slice(8));
  const daysInMonth = Number(lastDayOfMonth(month).slice(8));

  if (txs === undefined) return null;

  const hour = new Date().getHours();
  const hello = hour < 5 || hour >= 18 ? 'Bonsoir' : 'Salut';
  const dateLabel = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

  const importAge = lastImport ? Math.floor((Date.now() - lastImport) / DAY) : null;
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

      <header className="pt-safe mb-5 flex items-center justify-between">
        <div>
          <p className="text-[14px] font-medium text-muted first-letter:uppercase">{dateLabel}</p>
          <h1 className="text-[26px] font-extrabold tracking-tight">{hello} 👋</h1>
        </div>
        <Link to="/import" aria-label="Importer un relevé" className="grid h-12 w-12 place-items-center rounded-2xl bg-surface shadow-soft active:scale-95">
          <FileUp size={22} />
        </Link>
      </header>

      {txs.length === 0 ? (
        <EmptyState icon={<Wallet size={36} />} title="Importe ton premier relevé pour commencer" text="Un PDF de La Banque Postale ou un fichier CSV suffit. L'appli classe tout automatiquement.">
          <Button onClick={() => nav('/import')}>
            <FileUp size={19} /> Importer un relevé
          </Button>
          <DemoButton />
        </EmptyState>
      ) : (
        <>
          {/* Carte principale */}
          <motion.section
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-accent to-accent-2 p-5 text-on-accent shadow-lift"
          >
            <span className="absolute -top-16 -right-16 h-48 w-48 rounded-full bg-on-accent/8" aria-hidden />
            <p className="text-[14px] font-medium opacity-85">Solde actuel</p>
            {solde != null ? (
              <button onClick={() => setEditBalance(true)} className="tabular mt-0.5 block text-left text-[44px] leading-tight font-extrabold tracking-tight" aria-label="Modifier mon solde">
                {formatEUR(solde).replace(' €', '')}
                <span className="text-2xl opacity-75"> €</span>
              </button>
            ) : (
              <button onClick={() => setEditBalance(true)} className="mt-2 mb-1 rounded-xl bg-on-accent/15 px-3 py-2 text-[15px] font-bold">
                Indiquer mon solde
              </button>
            )}
            <p className="text-[13px] opacity-80">
              {balance ? `D'après ton relevé du ${formatDay(balance.date)}` : 'Indique-le une fois, l’appli le tient à jour'}
              {pending > 0 && ` · ${pending} saisie${pending > 1 ? 's' : ''} en attente`}
            </p>
            <div className="mt-4 flex gap-2.5">
              <div className="flex-1 rounded-2xl bg-on-accent/12 px-3 py-2.5 text-[12px]">
                Dépensé en {monthNameFromKey(month)}
                <b className="tabular mt-0.5 block text-[16px]">{formatEUR(-sum.spent)}</b>
              </div>
              <div className="flex-1 rounded-2xl bg-on-accent/12 px-3 py-2.5 text-[12px]">
                Reçu en {monthNameFromKey(month)}
                <b className="tabular mt-0.5 block text-[16px]">{formatEUR(sum.income, { sign: true })}</b>
              </div>
            </div>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-on-accent/20" aria-label={`Jour ${dayOfMonth} sur ${daysInMonth}`}>
              <motion.div className="h-full rounded-full bg-on-accent" initial={{ width: 0 }} animate={{ width: `${(dayOfMonth / daysInMonth) * 100}%` }} transition={{ duration: 0.9, delay: 0.2 }} />
            </div>
          </motion.section>

          {/* Rappels */}
          {(importAge == null || importAge >= 10 || backupDue) && (
            <div className="no-scrollbar -mx-5 mt-3.5 flex gap-2 overflow-x-auto px-5">
              {importAge != null && importAge >= 10 && (
                <Link to="/import" className="flex shrink-0 items-center gap-1.5 rounded-2xl bg-warn-soft px-3.5 py-2.5 text-[13px] font-bold text-warn">
                  <FileUp size={15} /> Dernier relevé il y a {importAge} jours
                </Link>
              )}
              {backupDue && (
                <Link to="/sauvegarde" className="flex shrink-0 items-center gap-1.5 rounded-2xl bg-accent-soft px-3.5 py-2.5 text-[13px] font-bold">
                  <CloudUpload size={15} /> Pense à sauvegarder
                </Link>
              )}
            </div>
          )}

          {toClassify > 0 && (
            <Link to="/a-classer" className="mt-3.5 flex items-center gap-3 rounded-[20px] bg-accent-soft p-3.5 active:scale-[0.99]">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-[16px] font-extrabold text-on-accent">{toClassify}</span>
              <span className="flex-1">
                <span className="block text-[15px] font-bold">Opération{toClassify > 1 ? 's' : ''} à classer</span>
                <span className="block text-[13px] text-muted">Une touche par opération</span>
              </span>
              <ChevronRight className="text-muted" />
            </Link>
          )}

          {topCats.length > 0 && (
            <>
              <SectionTitle title={`${monthNameFromKey(month)[0].toUpperCase()}${monthNameFromKey(month).slice(1)} par catégorie`} action={<Link to="/budgets" className="text-[14px] font-semibold text-muted">Tout voir</Link>} />
              <Card className="px-4 py-1.5">
                {topCats.map(([id, v]) => {
                  const c = id ? cats.get(id) : null;
                  return (
                    <Link key={id ?? 'none'} to={`/operations?cat=${id ?? 'none'}&mois=${month}`} className="block border-b border-line py-3 last:border-0">
                      <div className="mb-2 flex items-center justify-between text-[15px]">
                        <span className="font-semibold">{c?.name ?? 'À classer'}</span>
                        <span className="tabular font-semibold text-muted">{formatEUR(v)}</span>
                      </div>
                      <Bar ratio={v / maxCat} color={c?.color ?? 'var(--muted)'} />
                    </Link>
                  );
                })}
              </Card>
              <p className="mt-2 flex items-center gap-1.5 px-1 text-[13px] text-muted">
                <Sparkles size={14} /> Bientôt : des enveloppes par catégorie, avec alertes.
              </p>
            </>
          )}

          <SectionTitle title="Dernières opérations" action={<Link to="/operations" className="text-[14px] font-semibold text-muted">Tout voir</Link>} />
          <Card className="overflow-hidden">
            {txs.slice(0, 6).map((t) => (
              <TxRow key={t.id} tx={t} category={t.categoryId ? cats.get(t.categoryId) : null} onOpen={() => openTx(t)} onDelete={() => remove(t)} onCategorize={() => categorize(t)} />
            ))}
          </Card>
        </>
      )}

      <BalanceSheet open={editBalance} onClose={() => setEditBalance(false)} current={solde} />
    </Page>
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
        className="tabular mb-4 min-h-[60px] w-full rounded-2xl bg-surface-2/70 px-4 text-center text-3xl font-extrabold outline-none focus:ring-2 focus:ring-accent"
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
