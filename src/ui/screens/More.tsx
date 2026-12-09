import { CalendarClock, CloudUpload, Download, FileUp, GraduationCap, History, Info, Landmark, Moon, ShieldCheck, Sparkles, Tags, Trash2, UserRound, WandSparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { euros, formatEUR, parseUserAmount } from '../../core/money';
import { currentBalance } from '../../core/stats';
import { reclassifyAll } from '../../db/classifier';
import { DEFAULT_CUSHION, setSetting, SETTINGS } from '../../db/db';
import { clearDemo } from '../../db/demo';
import { wipeAll } from '../../db/backup';
import { Page } from '../components/Layout';
import { Sheet } from '../components/Sheet';
import { useToast } from '../components/Toast';
import { Button, Card, ListRow, Segmented, SectionTitle } from '../components/ui';
import { useBalance, useGuessCount, useSetting, useTransactions } from '../hooks/data';
import { useInstall } from '../install';
import { useTheme, type ThemePref } from '../theme';
import { BalanceSheet } from './Home';

export function More() {
  const nav = useNavigate();
  const toast = useToast();
  const [theme, setTheme] = useTheme();
  const guesses = useGuessCount();
  const demo = useSetting<boolean>(SETTINGS.demo);
  const cushion = useSetting<number>(SETTINGS.cushion) ?? DEFAULT_CUSHION;
  const holder = useSetting<string>(SETTINGS.holderName);
  const balance = useBalance();
  const txs = useTransactions();
  const { installed } = useInstall();
  const [sheet, setSheet] = useState<'balance' | 'wipe' | 'cushion' | 'name' | null>(null);
  const solde = currentBalance(balance, txs ?? []);

  return (
    <Page>
      <header className="pt-safe mb-4">
        <h1 className="pt-3 text-[30px] leading-tight font-extrabold tracking-tight">Réglages</h1>
      </header>
      <Card className="overflow-hidden">
        <ListRow icon={<FileUp size={19} />} title="Importer un relevé" subtitle="PDF La Banque Postale, CSV ou OFX" onClick={() => nav('/import')} />
        <ListRow icon={<Landmark size={19} />} title="Mon solde" subtitle={solde != null ? formatEUR(solde) : 'Pas encore indiqué'} onClick={() => setSheet('balance')} />
        <ListRow icon={<Sparkles size={19} />} title="Classements à vérifier" subtitle={guesses ? `${guesses} supposition${guesses > 1 ? 's' : ''} (facultatif)` : 'Tout est sûr'} onClick={() => nav('/a-verifier')} />
      </Card>

      <SectionTitle title="Le coach" />
      <Card className="overflow-hidden">
        <ListRow icon={<CalendarClock size={19} />} title="Prévisions" subtitle="Rentrées et charges attendues" onClick={() => nav('/previsions')} />
        <ListRow icon={<ShieldCheck size={19} />} title="Coussin de sécurité" subtitle={`${euros(cushion)} toujours gardés de côté`} onClick={() => setSheet('cushion')} />
        <ListRow icon={<UserRound size={19} />} title="Ton nom" subtitle={holder ? `${holder} · pour reconnaître tes virements vers ton épargne` : 'Pour reconnaître tes virements vers ton épargne'} onClick={() => setSheet('name')} />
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
        <ListRow danger icon={<Trash2 size={19} />} title="Tout effacer" onClick={() => setSheet('wipe')} />
      </Card>

      <SectionTitle title="Apparence" />
      <Card className="flex items-center gap-3 p-3">
        <Moon size={19} className="ml-1 shrink-0 text-muted" />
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

      <SectionTitle title="Aide" />
      <Card className="overflow-hidden">
        <ListRow icon={<GraduationCap size={19} />} title="Revoir le tuto" subtitle="À quoi sert l’appli, en 1 minute" onClick={() => nav('/tuto', { state: { fromSettings: true } })} />
      </Card>

      <div className="mt-8 flex gap-3 px-1 text-[13px] leading-relaxed text-muted">
        <Info size={16} className="mt-0.5 shrink-0" />
        <p>Mes Comptes v{__APP_VERSION__}. Tes données restent uniquement sur ce téléphone : l'appli ne se connecte à aucun serveur et n'envoie rien.</p>
      </div>

      <BalanceSheet open={sheet === 'balance'} onClose={() => setSheet(null)} current={solde} />
      <CushionSheet open={sheet === 'cushion'} onClose={() => setSheet(null)} current={cushion} />
      <NameSheet open={sheet === 'name'} onClose={() => setSheet(null)} current={holder ?? ''} />
      <Sheet open={sheet === 'wipe'} onClose={() => setSheet(null)} title="Tout effacer ?">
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
          <Button variant="soft" onClick={() => setSheet(null)}>
            Annuler
          </Button>
        </div>
      </Sheet>
    </Page>
  );
}

function CushionSheet({ open, onClose, current }: { open: boolean; onClose: () => void; current: number }) {
  const [v, setV] = useState('');
  const toast = useToast();
  const cents = parseUserAmount(v);
  return (
    <Sheet open={open} onClose={onClose} title="Coussin de sécurité">
      <p className="mb-4 text-[15px] text-muted">L’argent que le coach garde toujours de côté pour les imprévus. Il n’est jamais compté dans ce que tu peux dépenser.</p>
      <div className="mb-4 grid grid-cols-4 gap-2">
        {[0, 20, 50, 100].map((e) => (
          <button key={e} onClick={() => setV(String(e))} className={`min-h-11 rounded-xl text-[15px] font-bold ${(cents ?? current) === e * 100 ? 'bg-accent text-on-accent' : 'bg-surface-2/70'}`}>
            {e} €
          </button>
        ))}
      </div>
      <div className="relative mb-4">
        <input inputMode="decimal" placeholder={String(current / 100)} value={v} onChange={(e) => setV(e.target.value.replace(/[^\d.,]/g, ''))} className="tabular min-h-14 w-full rounded-2xl bg-surface-2/70 px-4 text-[22px] font-extrabold outline-none" aria-label="Montant du coussin" />
        <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-lg font-bold text-muted">€</span>
      </div>
      <Button
        className="mb-2 w-full"
        disabled={cents == null}
        onClick={async () => {
          await setSetting(SETTINGS.cushion, cents);
          toast(`Coussin : ${euros(cents!)}`);
          setV('');
          onClose();
        }}
      >
        Enregistrer
      </Button>
    </Sheet>
  );
}

function NameSheet({ open, onClose, current }: { open: boolean; onClose: () => void; current: string }) {
  const [v, setV] = useState(current);
  const toast = useToast();
  useEffect(() => {
    if (open) setV(current);
  }, [open, current]);
  return (
    <Sheet open={open} onClose={onClose} title="Ton nom">
      <p className="mb-4 text-[15px] text-muted">
        Il sert seulement à reconnaître les virements que tu te fais à toi-même (vers ton livret, par exemple), pour qu’ils ne soient pas comptés comme des dépenses. Il est lu dans ton relevé PDF et reste sur ce téléphone.
      </p>
      <input value={v} onChange={(e) => setV(e.target.value)} placeholder="Prénom Nom" autoCapitalize="words" className="mb-4 min-h-14 w-full rounded-2xl bg-surface-2/70 px-4 text-[18px] font-semibold outline-none" aria-label="Ton nom" />
      <Button
        className="mb-2 w-full"
        onClick={async () => {
          await setSetting(SETTINGS.holderName, v.trim() || null);
          const n = await reclassifyAll();
          toast(n ? `Enregistré · ${n} opération${n > 1 ? 's' : ''} reclassée${n > 1 ? 's' : ''}` : 'Enregistré');
          onClose();
        }}
      >
        Enregistrer
      </Button>
    </Sheet>
  );
}
