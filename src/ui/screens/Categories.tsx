import { Plus, Trash2, Wand2 } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { normalize, uid } from '../../core/text';
import type { Category, CategoryKind, Rule } from '../../core/types';
import { deleteRule, reapplyRules } from '../../db/actions';
import { db } from '../../db/db';
import { CATEGORY_ICONS, CategoryIcon, PALETTE } from '../icons';
import { Page } from '../components/Layout';
import { Sheet } from '../components/Sheet';
import { useToast } from '../components/Toast';
import { Button, Card, ScreenHeader, SectionTitle, Segmented } from '../components/ui';
import { useCategories, useCatMap } from '../hooks/data';

export function CategoriesScreen() {
  const cats = useCategories();
  const catMap = useCatMap();
  const rules = useLiveQuery(() => db.rules.toArray(), []) ?? [];
  const mine = rules.filter((r) => r.origin === 'user').sort((a, b) => b.createdAt - a.createdAt);
  const builtIn = rules.filter((r) => r.origin === 'default');
  const [edit, setEdit] = useState<Category | null>(null);
  const [newRule, setNewRule] = useState(false);
  const [showBuiltIn, setShowBuiltIn] = useState(false);
  const toast = useToast();

  return (
    <Page>
      <ScreenHeader back title="Catégories" subtitle="Touche une catégorie pour la modifier." />
      <Card className="overflow-hidden">
        {cats.filter((c) => !c.archived).map((c) => (
          <button key={c.id} onClick={() => setEdit(c)} className="flex min-h-[60px] w-full items-center gap-3 border-b border-line px-4 py-2.5 text-left last:border-0 active:bg-surface-2">
            <CategoryIcon category={c} size={38} />
            <span className="flex-1 text-[15px] font-semibold">{c.name}</span>
            <span className="text-[13px] text-muted">{c.kind === 'income' ? 'Revenu' : c.kind === 'transfer' ? 'Hors dépenses' : 'Dépense'}</span>
          </button>
        ))}
      </Card>
      <Button
        variant="soft"
        className="mt-3 w-full"
        onClick={() => setEdit({ id: '', name: '', icon: 'sparkles', color: PALETTE[cats.length % PALETTE.length], kind: 'expense', order: cats.length + 1 })}
      >
        <Plus size={18} /> Nouvelle catégorie
      </Button>

      <SectionTitle title="Mes règles" action={<button onClick={() => setNewRule(true)} className="text-[14px] font-semibold text-muted">Ajouter</button>} />
      <Card className="overflow-hidden">
        {mine.length === 0 && <p className="p-4 text-[14px] text-muted">Quand tu corriges une catégorie, l'appli te propose de créer une règle. Elles apparaîtront ici.</p>}
        {mine.map((r) => (
          <RuleRow key={r.id} rule={r} category={catMap.get(r.categoryId)} onDelete={async () => {
            await deleteRule(r.id);
            toast('Règle supprimée');
          }} />
        ))}
      </Card>

      <button onClick={() => setShowBuiltIn(!showBuiltIn)} className="mt-4 flex items-center gap-2 px-1 text-[14px] font-semibold text-muted">
        <Wand2 size={16} /> {builtIn.length} règles intégrées {showBuiltIn ? '▲' : '▼'}
      </button>
      {showBuiltIn && (
        <Card className="mt-2 overflow-hidden">
          {builtIn.map((r) => (
            <RuleRow key={r.id} rule={r} category={catMap.get(r.categoryId)} onDelete={() => deleteRule(r.id)} />
          ))}
        </Card>
      )}

      <CategoryEditor cat={edit} onClose={() => setEdit(null)} />
      <RuleEditor open={newRule} onClose={() => setNewRule(false)} categories={cats} />
    </Page>
  );
}

function RuleRow({ rule, category, onDelete }: { rule: Rule; category?: Category; onDelete: () => void }) {
  return (
    <div className="flex items-center gap-3 border-b border-line px-4 py-2.5 last:border-0">
      <CategoryIcon category={category} size={32} />
      <span className="min-w-0 flex-1 text-[14px]">
        <b className="block truncate">« {rule.pattern} »</b>
        <span className="text-muted">
          → {category?.name ?? '?'}
          {rule.sign === 'credit' ? ' (si reçu)' : rule.sign === 'debit' ? ' (si payé)' : ''}
        </span>
      </span>
      <button onClick={onDelete} aria-label="Supprimer la règle" className="grid h-10 w-10 place-items-center rounded-xl text-muted active:bg-surface-2">
        <Trash2 size={17} />
      </button>
    </div>
  );
}

function RuleEditor({ open, onClose, categories }: { open: boolean; onClose: () => void; categories: Category[] }) {
  const [pattern, setPattern] = useState('');
  const [catId, setCatId] = useState('');
  const toast = useToast();
  return (
    <Sheet open={open} onClose={onClose} title="Nouvelle règle">
      <div className="flex flex-col gap-3 pb-2">
        <label className="text-[14px] font-semibold text-muted">
          Si le libellé contient
          <input value={pattern} onChange={(e) => setPattern(e.target.value)} placeholder="ex. SNCF" className="mt-1.5 min-h-[52px] w-full rounded-2xl bg-surface-2/70 px-4 text-[16px] font-semibold text-text uppercase outline-none focus:ring-2 focus:ring-accent" />
        </label>
        <label className="text-[14px] font-semibold text-muted">
          alors classer en
          <select value={catId} onChange={(e) => setCatId(e.target.value)} className="mt-1.5 min-h-[52px] w-full rounded-2xl bg-surface-2/70 px-4 text-[16px] font-semibold text-text outline-none">
            <option value="">Choisir…</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <Button
          disabled={!normalize(pattern) || !catId}
          onClick={async () => {
            await db.rules.add({ id: uid(), pattern: normalize(pattern), categoryId: catId, sign: 'any', origin: 'user', createdAt: Date.now() });
            const n = await reapplyRules();
            toast(n ? `Règle créée · ${n} opération${n > 1 ? 's' : ''} reclassée${n > 1 ? 's' : ''}` : 'Règle créée');
            setPattern('');
            setCatId('');
            onClose();
          }}
        >
          Créer la règle
        </Button>
      </div>
    </Sheet>
  );
}

function CategoryEditor({ cat, onClose }: { cat: Category | null; onClose: () => void }) {
  const [draft, setDraft] = useState<Category | null>(null);
  const toast = useToast();
  const d = draft && cat && (draft.id === cat.id) ? draft : cat;
  const set = (patch: Partial<Category>) => setDraft({ ...d!, ...patch });
  const close = () => {
    setDraft(null);
    onClose();
  };

  return (
    <Sheet open={!!cat} onClose={close} title={cat?.id ? 'Modifier la catégorie' : 'Nouvelle catégorie'}>
      {d && (
        <div className="flex flex-col gap-4 pb-2">
          <div className="flex items-center gap-3">
            <CategoryIcon category={d} size={52} />
            <input value={d.name} onChange={(e) => set({ name: e.target.value })} placeholder="Nom" className="min-h-[52px] flex-1 rounded-2xl bg-surface-2/70 px-4 text-[17px] font-bold outline-none focus:ring-2 focus:ring-accent" />
          </div>
          <Segmented<CategoryKind>
            value={d.kind}
            onChange={(kind) => set({ kind })}
            options={[
              { value: 'expense', label: 'Dépense' },
              { value: 'income', label: 'Revenu' },
              { value: 'transfer', label: 'Hors dépenses' },
            ]}
          />
          {d.kind === 'expense' && (
            <div>
              <Segmented<'yes' | 'no'>
                value={d.essential ? 'yes' : 'no'}
                onChange={(v) => set({ essential: v === 'yes' })}
                options={[
                  { value: 'yes', label: 'Indispensable' },
                  { value: 'no', label: 'Plaisir' },
                ]}
              />
              <p className="mt-1.5 px-1 text-[13px] text-muted">Le coach réserve l’argent des dépenses indispensables (courses, transport…). Les plaisirs sont pris sur ce que tu peux dépenser.</p>
            </div>
          )}
          <div className="grid grid-cols-8 gap-2">
            {PALETTE.map((c) => (
              <button key={c} onClick={() => set({ color: c })} aria-label={`Couleur ${c}`} className={`aspect-square rounded-full transition ${d.color === c ? 'ring-3 ring-accent ring-offset-2 ring-offset-surface' : ''}`} style={{ background: c }} />
            ))}
          </div>
          <div className="grid grid-cols-6 gap-2">
            {Object.entries(CATEGORY_ICONS).map(([name, Icon]) => (
              <button key={name} onClick={() => set({ icon: name })} aria-label={`Icône ${name}`} className={`grid aspect-square place-items-center rounded-xl ${d.icon === name ? 'bg-accent text-on-accent' : 'bg-surface-2/70'}`}>
                <Icon size={20} />
              </button>
            ))}
          </div>
          <Button
            disabled={!d.name.trim()}
            onClick={async () => {
              await db.categories.put({ ...d, id: d.id || uid(), name: d.name.trim() });
              toast(d.id ? 'Catégorie modifiée' : 'Catégorie créée');
              close();
            }}
          >
            Enregistrer
          </Button>
          {d.id && (
            <Button
              variant="danger"
              onClick={async () => {
                const used = await db.transactions.where('categoryId').equals(d.id).count();
                if (used) {
                  await db.categories.update(d.id, { archived: true });
                  toast(`Catégorie masquée (${used} opération${used > 1 ? 's' : ''} la gardent)`);
                } else {
                  await db.categories.delete(d.id);
                  await db.rules.where('categoryId').equals(d.id).delete();
                  toast('Catégorie supprimée');
                }
                close();
              }}
            >
              <Trash2 size={18} /> Supprimer
            </Button>
          )}
        </div>
      )}
    </Sheet>
  );
}
