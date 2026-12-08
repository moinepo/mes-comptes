import { FileText, Undo2 } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { formatDay } from '../../core/dates';
import { db } from '../../db/db';
import { undoImport } from '../../db/importer';
import { useApp } from '../AppContext';
import { Page } from '../components/Layout';
import { useToast } from '../components/Toast';
import { Card, EmptyState, ScreenHeader } from '../components/ui';
import { InstallHelp } from './Onboarding';

export function ImportsHistory() {
  const imports = useLiveQuery(() => db.imports.orderBy('importedAt').reverse().toArray(), []);
  const toast = useToast();
  return (
    <Page>
      <ScreenHeader back title="Imports" />
      {imports?.length === 0 && <EmptyState icon={<FileText size={34} />} title="Aucun import" text="Tes relevés importés apparaîtront ici." />}
      {!!imports?.length && (
        <Card className="overflow-hidden">
          {imports.map((r) => (
            <div key={r.id} className="flex items-center gap-3 border-b border-line px-4 py-3.5 last:border-0">
              <FileText size={20} className="shrink-0 text-muted" />
              <div className="min-w-0 flex-1">
                <b className="block truncate text-[15px]">{r.fileName}</b>
                <span className="text-[13px] text-muted">
                  {new Date(r.importedAt).toLocaleDateString('fr-FR')} · {r.added} ajoutée{r.added > 1 ? 's' : ''}
                  {r.periodStart ? ` · ${formatDay(r.periodStart)} → ${formatDay(r.periodEnd!)}` : ''}
                </span>
              </div>
              <button
                aria-label="Annuler cet import"
                onClick={async () => {
                  await undoImport(r.id);
                  toast(`Import annulé · ${r.added} opération${r.added > 1 ? 's' : ''} retirée${r.added > 1 ? 's' : ''}`);
                }}
                className="grid h-11 w-11 place-items-center rounded-xl bg-surface-2/70 text-muted"
              >
                <Undo2 size={18} />
              </button>
            </div>
          ))}
        </Card>
      )}
    </Page>
  );
}

export function InstallScreen() {
  return (
    <Page>
      <ScreenHeader back title="Installer l'appli" subtitle="Plein écran, hors ligne, et des données protégées." />
      <InstallHelp />
    </Page>
  );
}

/**
 * Ajout par lien : …/#/add?montant=12.5&libelle=Boulangerie&categorie=courses&especes=1
 * (pour les Raccourcis ou un widget). Ouvre la saisie rapide pré-remplie.
 */
export function AddRoute() {
  const [params] = useSearchParams();
  const { openQuickAdd } = useApp();
  const nav = useNavigate();
  useEffect(() => {
    const amount = params.get('montant') ?? params.get('amount') ?? undefined;
    openQuickAdd({
      amount: amount?.replace(/[^\d.,]/g, ''),
      label: params.get('libelle') ?? params.get('label') ?? undefined,
      categoryId: params.get('categorie') ?? undefined,
      kind: params.get('type') === 'revenu' ? 'income' : 'expense',
      payment: params.get('especes') ? 'cash' : 'card',
    });
    nav('/', { replace: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
