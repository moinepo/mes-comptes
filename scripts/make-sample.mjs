// Génère public/exemple/releve-exemple.csv : FAUSSES données au format CSV de La Banque Postale.
import fs from 'fs';

let seed = 42;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const pick = (a) => a[Math.floor(rnd() * a.length)];
const between = (a, b) => Math.round((a + rnd() * (b - a)) * 100) / 100;
const p2 = (n) => String(n).padStart(2, '0');

const ops = [];
const add = (y, m, d, label, amount) => ops.push({ date: new Date(Date.UTC(y, m - 1, d)), label, amount });
const cb = (y, m, d, name, amount) => {
  const lag = d > 2 ? 1 + Math.floor(rnd() * 2) : 0;
  add(y, m, d, `ACHAT CB ${name} ${p2(d - lag)}.${p2(m)}.${String(y).slice(2)} CARTE NUMERO 123`, -amount);
};

const months = [[2026, 9], [2026, 10], [2026, 11], [2026, 12]];
for (const [y, m] of months) {
  const last = m === 12 ? 6 : new Date(Date.UTC(y, m, 0)).getUTCDate();
  const on = (d, fn) => d <= last && fn();
  // Revenus
  on(5, () => add(y, m, 5, `VIREMENT DE DDFIP BOUCHES DU RHONE BOURSE ${p2(m - 1 || 12)}-${y} DUPONT A BOURSES REFERENCE : 0190308600072001`, 145.4));
  on(13, () => add(y, m, 13, 'VIREMENT DE CAF BOUCHES DU RHONE 83861810V16 DUPONT REFERENCE : 0190288600021001', 125));
  on(2, () => add(y, m, 2, 'VIREMENT INSTANTANE DE M OU MME DUPONT SYLVIE', between(170, 240)));
  on(18, () => add(y, m, 18, 'VIREMENT INSTANTANE DE M OU MME DUPONT SYLVIE', between(40, 90)));
  // Abonnements
  on(1, () => add(y, m, 1, 'PRELEVEMENT DE BASIC FIT FR PRLV 1234567 REF 2026', -24.99));
  on(3, () => cb(y, m, 3, 'SPOTIFY P1A2B3C4', 5.99));
  on(8, () => add(y, m, 8, 'PRELEVEMENT DE FREE MOBILE ECH/081126 ID EMETTEUR/FR25ZZZ', -9.99));
  on(25, () => cb(y, m, 25, 'UBER *ONE ME', 5.99));
  // Vie courante
  for (let d = 2; d <= last; d += 1 + Math.floor(rnd() * 2)) {
    const r = rnd();
    if (r < 0.28) cb(y, m, d, pick(['CARREFOUR CITY', 'LIDL 1234', 'MONOPRIX', 'FRANPRIX MARSEILLE']), between(14, 55));
    else if (r < 0.5) cb(y, m, d, pick(['UBER *EATS', 'BURGER KING', 'FIVE GUYS', 'CROUS RESTO U', 'PIZZA NAPOLI']), between(9, 32));
    else if (r < 0.62) cb(y, m, d, pick(['RTM MARSEILLE', 'TOTAL ACCESS 13', 'SNCF INTERNET']), between(2, 35));
    else if (r < 0.7) cb(y, m, d, pick(['PATHE MARSEILLE', 'STEAM GAMES', 'FNAC']), between(9, 45));
    else if (r < 0.77) cb(y, m, d, pick(['ZARA', 'AMAZON PAYMENTS', 'DECATHLON']), between(15, 60));
    else if (r < 0.82) cb(y, m, d, 'PHARMACIE DU PORT', between(4, 18));
    else if (r < 0.9) cb(y, m, d, pick(['LE PETIT ZINC', 'KIOSQUE DU PORT', 'SUMUP *BOULANGERIE M']), between(3, 22));
    else add(y, m, d, `VIREMENT INSTANTANE WERO DE ${pick(['LUCAS M', 'INES B', 'YANIS K'])} resto`, between(8, 20));
  }
  on(10, () => add(y, m, 10, `CARTE X1234 ${p2(9)}/${p2(m)}/26 A 18H02 RETRAIT DAB MARSEILLE`, -30));
}
// Deux cafés identiques le même jour (test anti-doublons)
cb(2026, 11, 20, 'CAFE DE LA GARE', 1.2);
cb(2026, 11, 20, 'CAFE DE LA GARE', 1.2);

ops.sort((a, b) => b.date - a.date); // La Banque Postale : plus récent d'abord
const start = 186.4;
const balance = Math.round((start + ops.reduce((s, o) => s + o.amount, 0)) * 100) / 100;
const fr = (n) => n.toFixed(2).replace('.', ',');
const d = (dt) => `${p2(dt.getUTCDate())}/${p2(dt.getUTCMonth() + 1)}/${dt.getUTCFullYear()}`;
const lines = [
  'Numéro Compte   ;0000000X000',
  'Type   ;CCP',
  'Compte tenu en  ;euros',
  `Date      ;${d(ops[0].date)}`,
  `Solde (EUROS)   ;${fr(balance)}`,
  '',
  'Date;Libellé;Montant(EUROS)',
  ...ops.map((o) => `${d(o.date)};"${o.label}";${fr(o.amount)}`),
];
fs.writeFileSync('public/exemple/releve-exemple.csv', lines.join('\r\n') + '\r\n');
console.log(`${ops.length} opérations, solde final ${fr(balance)} €`);
