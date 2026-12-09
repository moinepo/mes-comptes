import type { ReactNode } from 'react';
import { dayMonth } from '../../core/dates';
import type { Forecast } from '../../core/forecast';
import { euros, formatEUR } from '../../core/money';
import { Sheet } from '../components/Sheet';

function Line({ label, value, strong, muted, plain }: { label: ReactNode; value: number; strong?: boolean; muted?: boolean; plain?: boolean }) {
  return (
    <div className={`flex items-baseline justify-between gap-3 py-2 ${strong ? 'border-t border-line font-bold' : ''} ${muted ? 'text-muted' : ''}`}>
      <span className="text-[15px]">{label}</span>
      <span className="tabular shrink-0 text-[15px] font-semibold whitespace-nowrap">{formatEUR(value, { sign: value > 0 && !strong && !plain })}</span>
    </div>
  );
}

/** « Comment c'est calculé ? » : le détail du chiffre principal, sans jargon. */
export function ExplainSheet({ open, onClose, f }: { open: boolean; onClose: () => void; f: Forecast }) {
  const until = dayMonth(f.horizon);
  const sureIn = f.events.filter((e) => e.date <= f.horizon && e.amount > 0 && e.sure && !e.late);
  const charges = f.events.filter((e) => e.date <= f.horizon && e.amount < 0);
  const days = Math.max(0, Math.round((Date.parse(f.horizon) - Date.parse(f.timeline.start)) / 86400000));
  const sum = (xs: typeof sureIn) => xs.reduce((a, e) => a + (e.prudentAmount ?? e.amount), 0);
  // le reste de la différence = dépenses du quotidien (calcul exact, pas d'arrondi qui traîne)
  const essentials = f.prudent.today + sum(sureIn) + sum(charges) - f.prudent.end;
  const lowBefore = f.prudent.lowest.date !== f.horizon && f.prudent.lowest.amount < f.prudent.end;
  const gapIn = f.gapEvents.filter((e) => e.sure).reduce((a, e) => a + (e.prudentAmount ?? e.amount), 0);

  return (
    <Sheet open={open} onClose={onClose} title="Comment c’est calculé ?">
      <p className="mb-3 text-[15px] leading-relaxed text-muted">
        Le chiffre « sans risque » est ce que tu peux dépenser pour tes envies (restos, sorties, achats…) d’ici le <b className="text-text">{until}</b>, en étant sûr de pouvoir payer tout le reste.
      </p>

      <div className="rounded-2xl bg-surface-2/50 px-4 py-2">
        <Line label={`Solde de ton relevé (${dayMonth(f.dataDate)})`} value={f.knownBalance} plain />
        {f.staleDays > 0 && (
          <>
            {gapIn !== 0 && <Line label="Rentrées sûres passées depuis" value={gapIn} />}
            <Line label={`Dépenses estimées depuis (${f.staleDays} j, avec marge)`} value={-f.gapSpending.prudent} />
          </>
        )}
        <Line label="Solde estimé aujourd’hui" value={f.prudent.today} strong />
        {sureIn.map((e, i) => (
          <Line key={`i${i}`} label={`${e.label} (${dayMonth(e.date)})`} value={e.prudentAmount ?? e.amount} />
        ))}
        {charges.map((e, i) => (
          <Line key={`c${i}`} label={`${e.label} (${dayMonth(e.date)})`} value={e.prudentAmount ?? e.amount} />
        ))}
        {essentials > 0 && <Line label={`Dépenses du quotidien (courses, transport…) sur ${days} j, avec marge`} value={-essentials} />}
        <Line label={`Solde prévu le ${until}`} value={f.prudent.end} strong />
        {lowBefore && <Line label={`Mais au plus bas, le ${dayMonth(f.prudent.lowest.date)}`} value={f.prudent.lowest.amount} strong />}
        <Line label="Coussin de sécurité gardé de côté" value={-f.cushion} />
        <Line label="Tu peux dépenser sans risque" value={f.prudent.safe} strong />
      </div>

      <h3 className="mt-5 mb-1 text-[16px] font-bold">Pourquoi « sans risque » ?</h3>
      <ul className="list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed text-muted">
        <li>On ne compte que l’argent <b className="text-text">sûr</b> : les rentrées régulières (CAF, bourse…) et celles que tu as confirmées.</li>
        <li>Tes dépenses du quotidien sont comptées avec 20 % de marge, au cas où.</li>
        <li>On regarde le moment où ton compte sera le plus bas, pas seulement la fin du mois.</li>
        <li>On garde toujours {euros(f.cushion)} de côté (modifiable dans Réglages).</li>
      </ul>

      {f.extra > 0 && (
        <>
          <h3 className="mt-5 mb-1 text-[16px] font-bold">Et les {euros(f.extra)} en plus ?</h3>
          <p className="text-[15px] leading-relaxed text-muted">
            C’est ce que tu pourras dépenser en plus si l’argent qui n’est pas garanti arrive comme d’habitude
            {f.rates.irregularIncome > 0 && <> (environ {euros(f.rates.irregularIncome * 30)} par mois de virements irréguliers)</>}
            {f.late.length > 0 && <> ou si {f.late.map((e) => e.label).join(', ')} finit par arriver</>}. Attends qu’il soit là pour le dépenser.
          </p>
        </>
      )}
      <p className="mt-5 mb-3 text-[13px] text-muted">
        Calculé uniquement sur ton téléphone, à partir de tes {f.rates.windowDays} derniers jours d’opérations. Rien n’est envoyé.
      </p>
    </Sheet>
  );
}
