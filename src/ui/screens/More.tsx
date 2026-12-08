import { CloudUpload, Download, FileUp, History, Info, Landmark, ListChecks, Moon, Tags, Trash2, WandSparkles } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatEUR } from '../../core/money';
import { currentBalance } from '../../core/stats';
import { SETTINGS } from '../../db/db';
import { clearDemo } from '../../db/demo';
import { wipeAll } from '../../db/backup';
import { Page } from '../components/Layout';
import { Sheet } from '../components/Sheet';
import { useToast } from '../components/Toast';
import { Button, Card, ListRow, ScreenHeader, Segmented, SectionTitle } from '../components/ui';
import { useBalance, useSetting, useTransactions, useUncategorizedCount } from '../hooks/data';
import { useInstall } from '../install';
import { useTheme, type ThemePref } from '../theme';
import { BalanceSheet } from './Home';

export function More() {
  const nav = useNavigate();
  const toast = useToast();
  const [theme, setTheme] = useTheme();
  const toClassify = useUncategorizedCount();
  const demo = useSetting<boolean>(SETTINGS.demo);
  const balance = useBalance();
  const txs = useTransactions();
  const { installed } = useInstall();
  const [editBalance, setEditBalance] = useState(false);
  const [confirmWipe, setConfirmWipe] = useState(false);
  const solde = currentBalance(balance, txs ?? []);

  return (
    <Page>
      <ScreenHeader title="Plus" />
      <Card className="overflow-hidden">
        <ListRow icon={<FileUp size={19} />} title="Importer un relevé" onClick={() => nav('/import')} />
        <ListRow icon={<ListChecks size={19} />} title="À classer" subtitle={toClassify ? `${toClassify} opération${toClassify > 1 ? 's' : ''}` : 'Tout est classé'} onClick={() => nav('/a-classer')} />
        <ListRow icon={<Landmark size={19} />} title="Mon solde" subtitle={solde != null ? formatEUR(solde) : 'Pas encore indiqué'} onClick={() => setEditBalance(true)} />
      </Card>

      <SectionTitle title="Organisation" />
      <Card className="overflow-hidden">
        <ListRow icon={<Tags size={19} />} title="Catégories et règles" subtitle="Couleurs, icônes, classement automatique" onClick={() => nav('/categories')} />
        <ListRow icon={<History size={19} />} title="Historique des imports" subtitle="Voir ou annuler un import" onClick={() => nav('/imports')} />
      </Card>

      <SectionTitle title="Mes données" />
      <Card className="overflow-hidden">
        <ListRow icon={<CloudUpload size={19} />} title="Sauvegarde et restauration" subtitle="Fichier à garder en lieu sûr" onClick={() => nav('/sauvegarde')} />
        {!installed && <ListRow icon={<Download size={19} />} title="Installer l'appli" subtitle="Sur ton écran d'accueil" onClick={() => nav('/installer')} />}
        {demo && (
          <ListRow
            icon={<WandSparkles size={19} />}
            title="Retirer les données d'exemple"
            onClick={async () => {
              await clearDemo();
              toast('Données d’exemple retirées');
            }}
          />
        )}
        <ListRow danger icon={<Trash2 size={19} />} title="Tout effacer" onClick={() => setConfirmWipe(true)} />
      </Card>

      <SectionTitle title="Apparence" />
      <Card className="flex items-center gap-3 p-3">
        <Moon size={19} className="ml-1 text-muted" />
        <div className="flex-1">
          <Segmented<ThemePref>
            value={theme}
            onChange={setTheme}
            options={[
              { value: 'auto', label: 'Auto' },
              { value: 'light', label: 'Clair' },
              { value: 'dark', label: 'Sombre' },
            ]}
          />
        </div>
      </Card>

      <div className="mt-8 flex gap-3 px-1 text-[13px] leading-relaxed text-muted">
        <Info size={16} className="mt-0.5 shrink-0" />
        <p>
          Mes Comptes v{__APP_VERSION__}. Tes données restent uniquement sur ce téléphone : l'appli ne se connecte à aucun serveur et n'envoie rien.
        </p>
      </div>

      <BalanceSheet open={editBalance} onClose={() => setEditBalance(false)} current={solde} />
      <Sheet open={confirmWipe} onClose={() => setConfirmWipe(false)} title="Tout effacer ?">
        <p className="mb-5 text-[15px] text-muted">Toutes tes opérations, catégories et règles seront supprimées de ce téléphone. Fais une sauvegarde avant si tu veux pouvoir revenir en arrière.</p>
        <div className="flex flex-col gap-3 pb-2">
          <Button
            variant="danger"
            onClick={async () => {
              await wipeAll();
              location.reload();
            }}
          >
            Oui, tout effacer
          </Button>
          <Button variant="soft" onClick={() => setConfirmWipe(false)}>Annuler</Button>
        </div>
      </Sheet>
    </Page>
  );
}
