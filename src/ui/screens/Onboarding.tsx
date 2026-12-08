import { Download, FileUp, Lock, MoreVertical, Share, Sparkles, WandSparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { setSetting, SETTINGS } from '../../db/db';
import { loadDemo } from '../../db/demo';
import { useToast } from '../components/Toast';
import { Button } from '../components/ui';
import { isIOS, useInstall } from '../install';
import { ImportFlow } from './Import';

export function DemoButton({ onLoaded }: { onLoaded?: () => void }) {
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  return (
    <Button
      variant="soft"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await loadDemo(`${import.meta.env.BASE_URL}exemple/releve-exemple.csv`);
        toast('Données d’exemple chargées · retire-les depuis Plus');
        setBusy(false);
        onLoaded?.();
      }}
    >
      <WandSparkles size={18} /> Essayer avec des données d'exemple
    </Button>
  );
}

/** Explication d'installation, adaptée au téléphone. */
export function InstallHelp() {
  const { installed, canPrompt, prompt } = useInstall();
  if (installed) return <p className="rounded-2xl bg-good-soft p-4 text-[15px] font-semibold text-good">L'appli est déjà installée sur ce téléphone 👍</p>;
  return (
    <div className="flex flex-col gap-3">
      {canPrompt && (
        <Button onClick={prompt}>
          <Download size={18} /> Installer Mes Comptes
        </Button>
      )}
      <ol className="flex flex-col gap-2.5 rounded-2xl bg-surface p-4 text-[15px] leading-relaxed shadow-soft">
        {isIOS() ? (
          <>
            <li>1. Dans Safari, touche <Share size={16} className="inline align-[-2px]" /> <b>Partager</b>.</li>
            <li>2. Choisis <b>Sur l'écran d'accueil</b>.</li>
            <li>3. Touche <b>Ajouter</b>.</li>
          </>
        ) : (
          <>
            <li>1. Dans Chrome, touche le menu <MoreVertical size={16} className="inline align-[-2px]" /> en haut à droite.</li>
            <li>2. Choisis <b>Installer l'application</b> (ou <b>Ajouter à l'écran d'accueil</b>).</li>
            <li>3. Confirme : l'icône Mes Comptes apparaît avec tes autres applis.</li>
          </>
        )}
      </ol>
    </div>
  );
}

/** Premier lancement : 3 écrans. */
export function Onboarding() {
  const [step, setStep] = useState(0);
  const nav = useNavigate();
  const finish = async () => {
    await setSetting(SETTINGS.onboarded, true);
    nav('/', { replace: true });
  };

  return (
    <main className="pt-safe pb-safe mx-auto flex min-h-dvh max-w-lg flex-col px-6">
      <div className="flex justify-center gap-1.5 py-5" aria-label={`Étape ${step + 1} sur 3`}>
        {[0, 1, 2].map((i) => (
          <motion.span key={i} animate={{ width: i === step ? 24 : 8 }} className={`h-2 rounded-full ${i <= step ? 'bg-accent' : 'bg-line'}`} />
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.section key={step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }} className="flex flex-1 flex-col">
          {step === 0 && (
            <>
              <div className="flex flex-1 flex-col justify-center">
                <motion.img src={`${import.meta.env.BASE_URL}icons/icon-192.png`} alt="" className="mb-8 h-24 w-24 rounded-[28px] shadow-lift" initial={{ scale: 0.8, rotate: -6 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', damping: 12 }} />
                <h1 className="text-[34px] leading-tight font-extrabold tracking-tight">Tes comptes,<br />sans prise de tête.</h1>
                <ul className="mt-8 flex flex-col gap-5 text-[16px]">
                  <li className="flex gap-3.5"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent-soft"><FileUp size={20} /></span><span><b>Importe ton relevé</b>, de temps en temps.<br /><span className="text-muted">PDF La Banque Postale ou CSV.</span></span></li>
                  <li className="flex gap-3.5"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent-soft"><Sparkles size={20} /></span><span><b>L'appli classe tout</b> toute seule<br /><span className="text-muted">et apprend de tes corrections.</span></span></li>
                  <li className="flex gap-3.5"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent-soft"><Lock size={20} /></span><span><b>Tout reste sur ton téléphone.</b><br /><span className="text-muted">Aucun compte, aucun serveur.</span></span></li>
                </ul>
              </div>
              <Button className="mb-6" onClick={() => setStep(1)}>Commencer</Button>
            </>
          )}
          {step === 1 && (
            <div className="flex flex-1 flex-col pb-6">
              <h1 className="mb-2 text-[28px] font-extrabold tracking-tight">Ton premier relevé</h1>
              <p className="mb-5 text-[15px] text-muted">Il suffit d'un fichier : l'appli s'occupe du reste.</p>
              <ImportFlow embedded onDone={() => setStep(2)} />
              <div className="mt-auto flex flex-col gap-2 pt-6">
                <DemoButton onLoaded={() => setStep(2)} />
                <Button variant="ghost" className="text-muted" onClick={() => setStep(2)}>Plus tard</Button>
              </div>
            </div>
          )}
          {step === 2 && (
            <>
              <div className="flex flex-1 flex-col">
                <h1 className="mb-2 text-[28px] font-extrabold tracking-tight">Sur ton écran d'accueil</h1>
                <p className="mb-6 text-[15px] text-muted">Installée, l'appli s'ouvre en plein écran, marche sans internet, et tes données sont protégées.</p>
                <InstallHelp />
              </div>
              <Button className="mb-6" onClick={finish}>C'est parti</Button>
            </>
          )}
        </motion.section>
      </AnimatePresence>
    </main>
  );
}
