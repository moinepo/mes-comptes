import { describe, expect, it } from 'vitest';
import { classifyAll, buildContext, classifyOne } from '../src/core/classify';
import { DEFAULT_RULES } from '../src/core/defaults';
import type { Transaction } from '../src/core/types';
import { tx } from './helpers';

const run = (txs: Transaction[], holder?: string) => {
  const changed = new Map(classifyAll(txs, DEFAULT_RULES, holder).map((t) => [t.id, t]));
  return txs.map((t) => changed.get(t.id) ?? t);
};

describe('classement automatique : tout est classé', () => {
  const data = [
    tx('2026-10-26', -18, 'VIREMENT INSTANTANE A\nDUPONT JEAN 10082f8c42a14eee89ae71c784d88bff'),
    tx('2026-10-30', 330, 'VIREMENT INSTANTANE DE\nM OU MME DUPONT SYLVIE'),
    tx('2026-11-05', 220, 'VIREMENT INSTANTANE DE\nM OU MME DUPONT SYLVIE'),
    tx('2026-11-09', 10, 'VIREMENT INSTANTANE WERO DE\nMLLE MARTIN INES T WERO 87e9a7f9c34c4b3eacdce4405c0d20'),
    tx('2026-11-09', -12, 'VIREMENT INSTANTANE WERO A\nDORIAN M'),
    tx('2026-11-10', 15, 'VIREMENT INSTANTANE WERO DE\nPAUL BERNARD'),
    tx('2026-10-28', -10.89, 'ACHAT CB JEDOMIEU 27.10.26\nCARTE NUMERO 674'),
    tx('2026-10-30', -329, 'VIREMENT POUR\nASSOCIATION SPORTIVE COMPTE FR7613369000103102210401221'),
    tx('2026-11-06', -217.2, 'ACHAT CB HELLO ASSO 05.11.26'),
    tx('2026-11-12', -5.75, 'ACHAT CB CHABRIER MARCHE 11.11.26'),
    tx('2026-11-13', 125, 'VIREMENT DE CAF BOUCHES DU RHONE'),
    tx('2026-11-14', -9.99, 'PRELEVEMENT DE ABCD TELECOM SERVICES'),
  ];
  const out = run(data, 'DUPONT JEAN');
  const cat = (i: number) => out[i].categoryId;

  it('aucune opération ne reste sans catégorie', () => expect(out.every((t) => t.categoryId)).toBe(true));
  it('virement vers toi-même → Épargne (sûr)', () => {
    expect(cat(0)).toBe('epargne');
    expect(out[0].categorySource).toBe('rule');
  });
  it('rentrée répétée d’un proche → Revenus', () => expect([cat(1), cat(2)]).toEqual(['revenus', 'revenus']));
  it('petit virement reçu d’un ami → Remboursements', () => expect(cat(3)).toBe('remboursements'));
  it('virement envoyé à un ami → Amis & famille', () => expect(cat(4)).toBe('amis'));
  it('un prénom de personne n’est pas pris pour un marchand (« Paul »)', () => expect(cat(5)).toBe('remboursements'));
  it('marchand inconnu → Divers, marqué comme supposition', () => {
    expect(cat(6)).toBe('divers');
    expect(out[6].categorySource).toBe('auto');
  });
  it('association → Loisirs', () => expect([cat(7), cat(8)]).toEqual(['loisirs', 'loisirs']));
  it('mot-clé générique (MARCHE) → Courses', () => expect(cat(9)).toBe('courses'));
  it('CAF → Revenus', () => expect(cat(10)).toBe('revenus'));
  it('prélèvement inconnu → Abonnements (supposition)', () => expect([cat(11), out[11].categorySource]).toEqual(['abonnements', 'auto']));

  it('apprend par ressemblance avec tes corrections', () => {
    const manual = (raw: string, c: string) => ({ ...tx('2026-11-01', -10, raw), categoryId: c, categorySource: 'manual' as const });
    const history = [manual('ACHAT CB MAISON JEDOMIEU 01.11.26', 'courses'), manual('ACHAT CB JEDOMIEU CENTRE 02.11.26', 'courses'), manual('ACHAT CB ZORBLAX 03.11.26', 'loisirs')];
    const ctx = buildContext(history, DEFAULT_RULES);
    expect(classifyOne(tx('2026-11-20', -8, 'ACHAT CB JEDOMIEU GARE 19.11.26'), ctx).categoryId).toBe('courses');
  });

  it('ne touche jamais un choix manuel', () => {
    const t = { ...tx('2026-11-01', -10, 'ACHAT CB SNCF'), categoryId: 'loisirs', categorySource: 'manual' as const };
    expect(run([t])[0].categoryId).toBe('loisirs');
  });
});

describe('virements reçus de personnes', () => {
  it('un ami qui rembourse plusieurs fois de petits montants → Remboursements', () => {
    const out = run([
      tx('2026-11-02', 22.37, 'VIREMENT INSTANTANE WERO DE\nINES B RESTO'),
      tx('2026-11-20', 18, 'VIREMENT INSTANTANE WERO DE\nINES B RESTO'),
    ]);
    expect(out.map((t) => t.categoryId)).toEqual(['remboursements', 'remboursements']);
  });
});
