import { ArrowLeft, ArrowRight, Download, FileUp, Lock, MoreVertical, PiggyBank, Share, ShoppingBag, Sparkles, Wallet, WandSparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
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
        toast('Données d’exemple chargées · retire-les dans Réglages');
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

const SLIDES = [
  {
    icon: Wallet,
    title: 'Combien je peux dépenser ?',
    text: 'Mes Comptes répond à cette question à tout moment, en tenant compte de tout ce qui doit encore passer sur ton compte : CAF, bourse, loyer, abonnements…',
  },
  {
    icon: FileUp,
    title: '1. Importe ton relevé',
    text: 'Télécharge ton relevé (PDF ou CSV) depuis La Banque Postale et ouvre-le ici. Une fois par semaine, c’est l’idéal.',
  },
  {
    icon: Sparkles,
    title: '2. Tout est classé tout seul',
    text: 'Courses, restos, transport, virements… Tu n’as rien à faire. Si l’appli se trompe, corrige d’une touche : elle s’en souvient.',
  },
  {
    icon: ShoppingBag,
    title: '3. Demande avant d’acheter',
    text: 'Tape un prix dans « Puis-je acheter… ? » : oui, oui mais ça serre, ou à partir de quelle date ça passe.',
  },
  {
    icon: PiggyBank,
    title: '4. Vois ce que tu peux économiser',
    text: 'Le Bilan te montre chaque mois ce que tu aurais pu mettre de côté (livraisons, frais, petits achats…), sans te faire la morale.',
  },
  {
    icon: Lock,
    title: 'Tout reste sur ton téléphone',
    text: 'Aucun compte à créer, aucun serveur : tes données bancaires ne quittent jamais ce téléphone.',
  },
];

/** Le tuto : quelques écrans à faire glisser. */
export function Tutorial({ onDone, doneLabel = 'Commencer' }: { onDone: () => void; doneLabel?: string }) {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const last = i === SLIDES.length - 1;
  const go = (n: number) => {
    if (n < 0 || n >= SLIDES.length) return;
    setDir(n > i ? 1 : -1);
    setI(n);
  };
  const S = SLIDES[i];
  return (
    <div className="flex flex-1 flex-col">
      <div className="flex items-center justify-between py-4">
        <div className="flex gap-1.5" aria-label={`Écran ${i + 1} sur ${SLIDES.length}`}>
          {SLIDES.map((_, k) => (
            <motion.span key={k} animate={{ width: k === i ? 22 : 8 }} className={`h-2 rounded-full ${k <= i ? 'bg-accent' : 'bg-line'}`} />
          ))}
        </div>
        {!last && (
          <button onClick={onDone} className="min-h-11 rounded-xl px-3 text-[15px] font-semibold text-muted">
            Passer
          </button>
        )}
      </div>
      <AnimatePresence mode="wait" custom={dir} initial={false}>
        <motion.section
          key={i}
          custom={dir}
          initial={{ opacity: 0, x: 40 * dir }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 * dir }}
          transition={{ duration: 0.22 }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.25}
          onDragEnd={(_, info) => {
            if (info.offset.x < -60) go(i + 1);
            else if (info.offset.x > 60) go(i - 1);
          }}
          className="flex flex-1 touch-pan-y flex-col justify-center"
        >
          {i === 0 ? (
            <div className="mb-8 rounded-[26px] bg-gradient-to-br from-accent to-accent-2 p-5 text-on-accent shadow-lift" aria-hidden>
              <p className="text-[14px] font-semibold opacity-90">Tu peux dépenser sans risque</p>
              <p className="tabular text-[42px] leading-tight font-extrabold">86 €</p>
              <p className="text-[14px] opacity-90">d’ici le 4 janvier · soit 3 €/jour</p>
            </div>
          ) : (
            <span className="mb-8 grid h-20 w-20 place-items-center rounded-[26px] bg-accent text-on-accent shadow-lift">
              <S.icon size={38} />
            </span>
          )}
          <h1 className="text-[30px] leading-tight font-extrabold tracking-tight">{S.title}</h1>
          <p className="mt-3 text-[17px] leading-relaxed text-muted">{S.text}</p>
        </motion.section>
      </AnimatePresence>
      <div className="flex gap-3 pt-4 pb-6">
        {i > 0 && (
          <Button variant="soft" className="w-[52px] shrink-0 px-0" onClick={() => go(i - 1)} aria-label="Précédent">
            <ArrowLeft size={20} />
          </Button>
        )}
        <Button className="flex-1" onClick={() => (last ? onDone() : go(i + 1))}>
          {last ? doneLabel : 'Suivant'} {!last && <ArrowRight size={19} />}
        </Button>
      </div>
    </div>
  );
}

/** Premier lancement : le tuto, puis le premier relevé, puis l'installation. */
export function Onboarding() {
  const [step, setStep] = useState(0);
  const nav = useNavigate();
  const finish = async () => {
    await setSetting(SETTINGS.tutorialDone, true);
    await setSetting(SETTINGS.onboarded, true);
    nav('/', { replace: true });
  };

  return (
    <main className="pt-safe pb-safe mx-auto flex min-h-dvh max-w-lg flex-col px-6">
      {step === 0 && (
        <Tutorial
          onDone={async () => {
            await setSetting(SETTINGS.tutorialDone, true);
            setStep(1);
          }}
        />
      )}
      {step === 1 && (
        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} className="flex flex-1 flex-col pt-6 pb-6">
          <h1 className="mb-2 text-[28px] font-extrabold tracking-tight">Ton premier relevé</h1>
          <p className="mb-5 text-[15px] text-muted">Dans l’appli La Banque Postale : Comptes › Relevés › télécharge le dernier PDF. Puis choisis-le ici.</p>
          <ImportFlow embedded onDone={() => setStep(2)} />
          <div className="mt-auto flex flex-col gap-2 pt-6">
            <DemoButton onLoaded={() => setStep(2)} />
            <Button variant="ghost" className="text-muted" onClick={() => setStep(2)}>
              Plus tard
            </Button>
          </div>
        </motion.div>
      )}
      {step === 2 && (
        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} className="flex flex-1 flex-col pt-6">
          <div className="flex flex-1 flex-col">
            <h1 className="mb-2 text-[28px] font-extrabold tracking-tight">Sur ton écran d'accueil</h1>
            <p className="mb-6 text-[15px] text-muted">Installée, l'appli s'ouvre en plein écran et marche sans internet.</p>
            <InstallHelp />
          </div>
          <Button className="mb-6" onClick={finish}>
            C'est parti
          </Button>
        </motion.div>
      )}
    </main>
  );
}

/** « Revoir le tuto » depuis les réglages. */
export function TutorialScreen() {
  const nav = useNavigate();
  const loc = useLocation();
  const fromSettings = !!(loc.state as { fromSettings?: boolean } | null)?.fromSettings;
  return (
    <main className="pt-safe pb-safe mx-auto flex min-h-dvh max-w-lg flex-col px-6">
      <Tutorial
        doneLabel="J’ai compris"
        onDone={async () => {
          await setSetting(SETTINGS.tutorialDone, true);
          if (fromSettings) nav(-1);
          else nav('/', { replace: true });
        }}
      />
    </main>
  );
}
