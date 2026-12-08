import { motion } from 'motion/react';
import { ChevronLeft } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatEUR } from '../../core/money';

export function Button({ variant = 'primary', className = '', children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'soft' | 'ghost' | 'danger' }) {
  const styles = {
    primary: 'bg-accent text-on-accent shadow-lift',
    soft: 'bg-accent-soft text-text',
    ghost: 'text-text',
    danger: 'bg-bad-soft text-bad',
  }[variant];
  return (
    <button
      className={`flex min-h-[52px] items-center justify-center gap-2 rounded-2xl px-5 text-[16px] font-bold transition active:scale-[0.97] disabled:opacity-40 ${styles} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-[22px] bg-surface shadow-soft ${className}`}>{children}</div>;
}

export function SectionTitle({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="mt-7 mb-3 flex items-baseline justify-between px-1">
      <h2 className="text-[17px] font-bold tracking-tight">{title}</h2>
      {action}
    </div>
  );
}

/** En-tête d'écran : grand titre, bouton retour optionnel. */
export function ScreenHeader({ title, subtitle, back, right }: { title: string; subtitle?: string; back?: boolean; right?: ReactNode }) {
  const nav = useNavigate();
  return (
    <header className="pt-safe mb-4">
      <div className="flex min-h-11 items-center justify-between">
        {back ? (
          <button onClick={() => nav(-1)} className="-ml-2 flex h-11 items-center gap-1 rounded-xl pr-3 pl-1 font-semibold text-muted" aria-label="Retour">
            <ChevronLeft size={24} /> Retour
          </button>
        ) : (
          <span />
        )}
        {right}
      </div>
      <h1 className="mt-1 text-[30px] leading-tight font-extrabold tracking-tight">{title}</h1>
      {subtitle && <p className="mt-1 text-[15px] text-muted">{subtitle}</p>}
    </header>
  );
}

/** Montant : dépenses en couleur d'encre, revenus en vert. */
export function Amount({ cents, className = '', plain = false }: { cents: number; className?: string; plain?: boolean }) {
  return <span className={`tabular font-bold whitespace-nowrap ${!plain && cents > 0 ? 'text-good' : ''} ${className}`}>{formatEUR(cents, { sign: cents > 0 })}</span>;
}

/** Barre qui se remplit à l'affichage. */
export function Bar({ ratio, color }: { ratio: number; color: string }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-surface-2">
      <motion.div
        className="h-full rounded-full"
        style={{ background: color }}
        initial={{ width: 0 }}
        animate={{ width: `${Math.max(2, Math.min(1, ratio) * 100)}%` }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  );
}

export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: Array<{ value: T; label: string }>; onChange: (v: T) => void }) {
  return (
    <div className="flex rounded-2xl bg-surface-2 p-1" role="tablist">
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={`relative min-h-11 flex-1 rounded-xl text-[15px] font-semibold transition ${value === o.value ? 'text-text' : 'text-muted'}`}
        >
          {value === o.value && <motion.span layoutId={`seg-${options.map((x) => x.value).join()}`} className="absolute inset-0 rounded-xl bg-surface shadow-soft" transition={{ type: 'spring', damping: 30, stiffness: 400 }} />}
          <span className="relative">{o.label}</span>
        </button>
      ))}
    </div>
  );
}

export function EmptyState({ icon, title, text, children }: { icon: ReactNode; title: string; text?: string; children?: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center px-6 py-12 text-center">
      <div className="mb-5 grid h-20 w-20 place-items-center rounded-[26px] bg-accent-soft text-accent">{icon}</div>
      <h2 className="text-xl font-bold tracking-tight">{title}</h2>
      {text && <p className="mt-2 max-w-xs text-[15px] leading-relaxed text-muted">{text}</p>}
      {children && <div className="mt-6 flex w-full max-w-xs flex-col gap-3">{children}</div>}
    </motion.div>
  );
}

export function ListRow({ icon, title, subtitle, right, onClick, danger }: { icon?: ReactNode; title: string; subtitle?: string; right?: ReactNode; onClick?: () => void; danger?: boolean }) {
  return (
    <button onClick={onClick} className="flex min-h-[60px] w-full items-center gap-3.5 border-b border-line px-4 py-3 text-left last:border-0 active:bg-surface-2">
      {icon && <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${danger ? 'bg-bad-soft text-bad' : 'bg-accent-soft text-accent'}`}>{icon}</span>}
      <span className="min-w-0 flex-1">
        <span className={`block text-[15px] font-semibold ${danger ? 'text-bad' : ''}`}>{title}</span>
        {subtitle && <span className="block truncate text-[13px] text-muted">{subtitle}</span>}
      </span>
      {right}
    </button>
  );
}
