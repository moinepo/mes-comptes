import { AlertCircle, ArrowRight, CheckCircle2, FileText, FileUp, Loader2, Sparkles, Undo2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { applyMapping, type CsvAnalysis } from '../../core/csv';
import { formatDay, todayISO } from '../../core/dates';
import { formatEUR, parseUserAmount } from '../../core/money';
import type { Balance, CsvMapping, DateOrder, ImportRecord } from '../../core/types';
import { setBalance } from '../../db/actions';
import { getSetting, SETTINGS } from '../../db/db';
import { commitImport, ImportError, prepareImport, readStatementFile, saveProfile, undoImport, type ImportPreview } from '../../db/importer';
import { Page } from '../components/Layout';
import { useToast } from '../components/Toast';
import { Button, Card, ScreenHeader } from '../components/ui';
import { tap } from '../haptics';

type Step =
  | { s: 'pick' }
  | { s: 'reading' }
  | { s: 'mapping'; analysis: CsvAnalysis }
  | { s: 'preview'; preview: ImportPreview; askBalance: boolean }
  | { s: 'done'; record: ImportRecord }
  | { s: 'error'; message: string };

/** Parcours d'import, utilisé seul (/import) ou dans le premier lancement. */
export function ImportFlow({ onDone, embedded = false }: { onDone?: (r: ImportRecord | null) => void; embedded?: boolean }) {
  const [step, setStep] = useState<Step>({ s: 'pick' });
  const [fileName, setFileName] = useState('');
  const [balanceInput, setBalanceInput] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const nav = useNavigate();
  const toast = useToast();

  const toPreview = async (statement: Parameters<typeof prepareImport>[0]) => {
    const preview = await prepareImport(statement);
    const hasBalance = !!statement.balance || !!(await getSetting<Balance>(SETTINGS.balance));
    setStep({ s: 'preview', preview, askBalance: !hasBalance });
  };

  const onFile = async (file: File) => {
    setFileName(file.name);
    setStep({ s: 'reading' });
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const { extractPdfText } = await import('../../core/pdf');
      const r = await readStatementFile(file.name, bytes, extractPdfText);
      if (r.kind === 'needs-mapping') setStep({ s: 'mapping', analysis: r.analysis });
      else await toPreview(r.statement);
    } catch (e) {
      setStep({ s: 'error', message: e instanceof ImportError ? e.message : "Je n'arrive pas à lire ce fichier. Vérifie que c'est bien un relevé (PDF, CSV ou OFX)." });
      console.error(e);
    }
  };

  const confirm = async (preview: ImportPreview) => {
    const record = await commitImport(preview, fileName);
    const b = parseUserAmount(balanceInput.replace('-', ''));
    if (b != null) await setBalance(balanceInput.trim().startsWith('-') ? -b : b, todayISO());
    tap(20);
    setStep({ s: 'done', record });
  };

  return (
    <div>
      <input ref={fileRef} type="file" accept=".csv,.pdf,.ofx,.qfx,.txt,text/csv,application/pdf" className="hidden" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />

      {step.s === 'pick' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <button onClick={() => fileRef.current?.click()} className="flex w-full flex-col items-center gap-3 rounded-[26px] border-2 border-dashed border-accent/30 bg-surface px-6 py-10 text-center shadow-soft active:scale-[0.99]">
            <span className="grid h-16 w-16 place-items-center rounded-[22px] bg-accent text-on-accent"><FileUp size={30} /></span>
            <b className="text-lg">Choisir mon relevé</b>
            <span className="text-[14px] text-muted">PDF La Banque Postale, CSV ou OFX</span>
          </button>
          <Card className="mt-5 p-5 text-[14px] leading-relaxed">
            <b className="mb-2 block text-[15px]">Où trouver mon relevé ?</b>
            <p><b>PDF</b> : appli La Banque Postale → <i>Comptes</i> → ton CCP → <i>Relevés</i> → télécharge le mois voulu.</p>
            <p className="mt-2"><b>CSV</b> (plus récent) : site labanquepostale.fr → ton compte → <i>Télécharger</i> les opérations au format CSV.</p>
            <p className="mt-3 text-muted">Tu peux importer le même relevé deux fois sans risque : les opérations déjà connues sont ignorées.</p>
          </Card>
        </motion.div>
      )}

      {step.s === 'reading' && (
        <div className="flex flex-col items-center gap-3 py-20 text-muted">
          <Loader2 size={32} className="animate-spin" />
          <p className="font-semibold">Lecture de {fileName}…</p>
        </div>
      )}

      {step.s === 'error' && (
        <div className="flex flex-col gap-4">
          <div className="flex gap-3 rounded-2xl bg-bad-soft p-4 text-bad">
            <AlertCircle className="shrink-0" />
            <p className="text-[15px] font-medium">{step.message}</p>
          </div>
          <Button onClick={() => fileRef.current?.click()}>Choisir un autre fichier</Button>
        </div>
      )}

      {step.s === 'mapping' && (
        <MappingStep
          analysis={step.analysis}
          onCancel={() => setStep({ s: 'pick' })}
          onValid={async (m) => {
            try {
              const statement = applyMapping(step.analysis, m);
              await saveProfile(step.analysis, m);
              await toPreview(statement);
            } catch (e) {
              toast(e instanceof Error ? e.message : 'Correspondance invalide');
            }
          }}
        />
      )}

      {step.s === 'preview' && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-4">
          <Card className="p-5">
            <div className="flex items-center gap-3">
              <FileText className="text-muted" />
              <div className="min-w-0">
                <b className="block truncate">{fileName}</b>
                {step.preview.periodStart && (
                  <span className="text-[13px] text-muted">
                    du {formatDay(step.preview.periodStart)} au {formatDay(step.preview.periodEnd!, true)}
                  </span>
                )}
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Stat n={step.preview.toAdd.length} label={step.preview.toAdd.length > 1 ? 'nouvelles opérations' : 'nouvelle opération'} strong />
              <Stat n={step.preview.duplicates} label="déjà connues, ignorées" />
            </div>
            {step.preview.toAdd.length > 0 && (
              <p className="mt-3 flex items-center gap-2 text-[14px] font-semibold">
                <Sparkles size={16} className="shrink-0 text-accent" /> Toutes classées automatiquement
              </p>
            )}
            {step.preview.reconciled > 0 && (
              <p className="mt-1.5 text-[14px] text-muted">
                {step.preview.reconciled} dépense{step.preview.reconciled > 1 ? 's' : ''} saisie{step.preview.reconciled > 1 ? 's' : ''} à la main retrouvée{step.preview.reconciled > 1 ? 's' : ''} (pas de doublon).
              </p>
            )}
            {step.preview.statement.balance && (
              <p className="mt-4 text-[14px] text-muted">
                Solde lu dans le relevé : <b className="tabular text-text">{formatEUR(step.preview.statement.balance.amount)}</b> au {formatDay(step.preview.statement.balance.date)}
              </p>
            )}
          </Card>
          {step.askBalance && (
            <Card className="p-5">
              <b className="block">Ton solde aujourd'hui (facultatif)</b>
              <p className="mt-1 mb-3 text-[14px] text-muted">Ce fichier n'indique pas ton solde. Recopie-le depuis ton appli bancaire pour l'afficher sur l'accueil.</p>
              <input inputMode="text" placeholder="ex. 195,29" value={balanceInput} onChange={(e) => setBalanceInput(e.target.value.replace(/[^\d.,-]/g, ''))} className="tabular min-h-[52px] w-full rounded-2xl bg-surface-2/70 px-4 text-lg font-bold outline-none focus:ring-2 focus:ring-accent" />
            </Card>
          )}
          {step.preview.toAdd.length === 0 ? (
            <>
              <p className="text-center text-[15px] text-muted">Rien de nouveau dans ce relevé : tout est déjà dans l'appli.</p>
              <Button variant="soft" onClick={() => (onDone ? onDone(null) : nav('/'))}>Fermer</Button>
            </>
          ) : (
            <Button onClick={() => confirm(step.preview)}>
              Importer {step.preview.toAdd.length} opération{step.preview.toAdd.length > 1 ? 's' : ''}
            </Button>
          )}
        </motion.div>
      )}

      {step.s === 'done' && (
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center gap-4 py-6 text-center">
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', damping: 12, stiffness: 200, delay: 0.1 }} className="grid h-20 w-20 place-items-center rounded-full bg-good-soft text-good">
            <CheckCircle2 size={44} />
          </motion.span>
          <h2 className="text-2xl font-extrabold tracking-tight">C'est importé !</h2>
          <p className="max-w-xs text-[15px] text-muted">
            {step.record.added} opération{step.record.added > 1 ? 's' : ''} ajoutée{step.record.added > 1 ? 's' : ''}
            {' et classée'}{step.record.added > 1 ? 's' : ''}. Tes prévisions sont à jour.
          </p>
          <div className="mt-2 flex w-full max-w-xs flex-col gap-3">
            <Button onClick={() => (onDone ? onDone(step.record) : nav('/', { replace: true }))}>
              {embedded ? 'Continuer' : 'Voir ce que je peux dépenser'} <ArrowRight size={18} />
            </Button>
            <button
              className="mt-1 flex items-center justify-center gap-1.5 py-2 text-[14px] font-semibold text-muted"
              onClick={async () => {
                await undoImport(step.record.id);
                toast('Import annulé');
                setStep({ s: 'pick' });
              }}
            >
              <Undo2 size={15} /> Annuler cet import
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}

function Stat({ n, label, strong }: { n: number; label: string; strong?: boolean }) {
  return (
    <div className={`rounded-2xl p-3 ${strong ? 'bg-accent text-on-accent' : 'bg-surface-2/70'}`}>
      <b className="tabular block text-2xl">{n}</b>
      <span className={`text-[12px] leading-tight ${strong ? 'opacity-85' : 'text-muted'}`}>{label}</span>
    </div>
  );
}

/** Correspondance des colonnes (première fois pour un format CSV inconnu ; mémorisée ensuite). */
function MappingStep({ analysis, onValid, onCancel }: { analysis: CsvAnalysis; onValid: (m: CsvMapping) => void; onCancel: () => void }) {
  const [m, setM] = useState<CsvMapping>(analysis.guess);
  const [split, setSplit] = useState(analysis.guess.amount == null);
  const cols = analysis.headers.map((h, i) => ({ i, label: h || `Colonne ${i + 1}`, sample: analysis.rows[analysis.dataStart]?.[i] ?? '' }));
  const effective: CsvMapping = split ? { ...m, amount: undefined } : { ...m, debit: undefined, credit: undefined };
  const preview = useMemo(() => {
    try {
      return applyMapping(analysis, effective).transactions.slice(0, 3);
    } catch {
      return null;
    }
  }, [analysis, effective]); // eslint-disable-line react-hooks/exhaustive-deps

  const Select = ({ label, value, onChange, optional }: { label: string; value?: number; onChange: (v?: number) => void; optional?: boolean }) => (
    <label className="flex items-center justify-between gap-3 border-b border-line py-3 last:border-0">
      <span className="text-[15px] font-semibold">{label}</span>
      <select value={value ?? ''} onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value))} className="max-w-[60%] min-h-11 rounded-xl bg-surface-2/70 px-3 text-[15px] outline-none">
        {optional && <option value="">—</option>}
        {cols.map((c) => (
          <option key={c.i} value={c.i}>
            {c.label} {c.sample && `(${c.sample.slice(0, 18)})`}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <div className="flex flex-col gap-4">
      <p className="text-[15px] leading-relaxed text-muted">C'est la première fois que je vois ce format. Vérifie quelle colonne contient quoi : je m'en souviendrai pour les prochaines fois.</p>
      <Card className="px-4 py-1">
        <Select label="Date" value={m.date} onChange={(v) => setM({ ...m, date: v ?? 0 })} />
        <Select label="Libellé" value={m.label[0]} onChange={(v) => setM({ ...m, label: v == null ? [] : [v, ...m.label.slice(1).filter((x) => x !== v)] })} />
        <Select label="Détail (facultatif)" optional value={m.label[1]} onChange={(v) => setM({ ...m, label: v == null ? m.label.slice(0, 1) : [m.label[0], v] })} />
        <label className="flex items-center justify-between gap-3 border-b border-line py-3">
          <span className="text-[15px] font-semibold">Débit et crédit séparés</span>
          <input type="checkbox" checked={split} onChange={(e) => setSplit(e.target.checked)} className="h-6 w-6 accent-[var(--accent)]" />
        </label>
        {split ? (
          <>
            <Select label="Débit" optional value={m.debit} onChange={(v) => setM({ ...m, debit: v })} />
            <Select label="Crédit" optional value={m.credit} onChange={(v) => setM({ ...m, credit: v })} />
          </>
        ) : (
          <Select label="Montant" value={m.amount} onChange={(v) => setM({ ...m, amount: v })} />
        )}
        <label className="flex items-center justify-between gap-3 py-3">
          <span className="text-[15px] font-semibold">Format de date</span>
          <select value={m.dateOrder} onChange={(e) => setM({ ...m, dateOrder: e.target.value as DateOrder })} className="min-h-11 rounded-xl bg-surface-2/70 px-3 text-[15px] outline-none">
            <option value="dmy">jour/mois/année</option>
            <option value="mdy">mois/jour/année</option>
            <option value="ymd">année-mois-jour</option>
          </select>
        </label>
      </Card>
      <Card className="p-4">
        <b className="mb-2 block text-[14px] text-muted">Aperçu</b>
        {preview ? (
          preview.map((t, i) => (
            <div key={i} className="flex justify-between gap-3 border-b border-line py-2 text-[14px] last:border-0">
              <span className="truncate">{formatDay(t.date)} · {t.rawLabel.split('\n')[0]}</span>
              <span className={`tabular font-bold ${t.amount > 0 ? 'text-good' : ''}`}>{formatEUR(t.amount, { sign: t.amount > 0 })}</span>
            </div>
          ))
        ) : (
          <p className="text-[14px] text-bad">Ces colonnes ne donnent aucune opération lisible.</p>
        )}
      </Card>
      <Button disabled={!preview} onClick={() => onValid(effective)}>Valider</Button>
      <Button variant="ghost" onClick={onCancel}>Annuler</Button>
    </div>
  );
}

export function ImportScreen() {
  return (
    <Page>
      <ScreenHeader back title="Importer un relevé" />
      <ImportFlow />
    </Page>
  );
}
