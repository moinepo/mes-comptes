import { CloudUpload, FolderOpen, ShieldCheck } from 'lucide-react';
import { useRef, useState } from 'react';
import { backupFileName, exportBackup, markBackupDone, restoreBackup, validateBackup, type Backup } from '../../db/backup';
import { SETTINGS } from '../../db/db';
import { Page } from '../components/Layout';
import { Sheet } from '../components/Sheet';
import { useToast } from '../components/Toast';
import { Button, Card, ScreenHeader } from '../components/ui';
import { useSetting } from '../hooks/data';

export function BackupScreen() {
  const toast = useToast();
  const last = useSetting<number>(SETTINGS.lastBackupAt);
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Backup | null>(null);

  const save = async () => {
    const data = await exportBackup();
    const file = new File([JSON.stringify(data)], backupFileName(), { type: 'application/json' });
    // Partage (Drive, mail à toi-même…) si possible, sinon téléchargement
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: 'Sauvegarde Mes Comptes' });
        await markBackupDone();
        toast('Sauvegarde prête');
        return;
      } catch (e) {
        if ((e as Error).name === 'AbortError') return;
      }
    }
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    await markBackupDone();
    toast('Sauvegarde téléchargée');
  };

  const onFile = async (f: File) => {
    try {
      setPending(validateBackup(JSON.parse(await f.text())));
    } catch (e) {
      toast(e instanceof SyntaxError ? "Ce fichier n'est pas lisible." : (e as Error).message);
    }
  };

  return (
    <Page>
      <ScreenHeader back title="Sauvegarde" subtitle={last ? `Dernière sauvegarde le ${new Date(last).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}` : 'Aucune sauvegarde pour l’instant'} />
      <Card className="mb-4 flex gap-3 p-4 text-[14px] leading-relaxed">
        <ShieldCheck size={20} className="mt-0.5 shrink-0 text-good" />
        <p>Tes données ne sont que sur ce téléphone. Une sauvegarde par mois, rangée dans ton Drive ou envoyée à toi-même, te protège si tu changes de téléphone ou vides ton navigateur.</p>
      </Card>
      <div className="flex flex-col gap-3">
        <Button onClick={save}>
          <CloudUpload size={19} /> Créer une sauvegarde
        </Button>
        <Button variant="soft" onClick={() => fileRef.current?.click()}>
          <FolderOpen size={19} /> Restaurer une sauvegarde
        </Button>
      </div>
      <input ref={fileRef} type="file" accept=".json,application/json" className="hidden" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />

      <Sheet open={!!pending} onClose={() => setPending(null)} title="Restaurer cette sauvegarde ?">
        {pending && (
          <>
            <p className="mb-5 text-[15px] text-muted">
              Sauvegarde du {new Date(pending.exportedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })} : {pending.data.transactions.length} opérations.
              Elle <b className="text-text">remplacera</b> toutes les données actuelles de l'appli.
            </p>
            <div className="flex flex-col gap-3 pb-2">
              <Button
                onClick={async () => {
                  await restoreBackup(pending);
                  setPending(null);
                  toast('Sauvegarde restaurée');
                }}
              >
                Restaurer
              </Button>
              <Button variant="soft" onClick={() => setPending(null)}>Annuler</Button>
            </div>
          </>
        )}
      </Sheet>
    </Page>
  );
}
