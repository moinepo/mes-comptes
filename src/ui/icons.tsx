import {
  Banknote, Bike, BookOpen, Car, Coffee, Dumbbell, Gamepad2, Gift, GraduationCap, HeartPulse, Home, Laptop, Music,
  Package, PartyPopper, Plane, PawPrint, PiggyBank, Repeat, Shirt, ShoppingBag, ShoppingCart, Smartphone, Sparkles,
  TrainFront, UtensilsCrossed, Wallet, Wrench, Baby, CircleHelp, Users, HandCoins, type LucideIcon,
} from 'lucide-react';
import type { Category } from '../core/types';

export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  cart: ShoppingCart,
  utensils: UtensilsCrossed,
  train: TrainFront,
  home: Home,
  repeat: Repeat,
  gamepad: Gamepad2,
  party: PartyPopper,
  heart: HeartPulse,
  graduation: GraduationCap,
  bag: ShoppingBag,
  gift: Gift,
  package: Package,
  wallet: Wallet,
  piggy: PiggyBank,
  banknote: Banknote,
  coffee: Coffee,
  car: Car,
  bike: Bike,
  plane: Plane,
  music: Music,
  book: BookOpen,
  dumbbell: Dumbbell,
  shirt: Shirt,
  phone: Smartphone,
  laptop: Laptop,
  paw: PawPrint,
  baby: Baby,
  wrench: Wrench,
  sparkles: Sparkles,
  users: Users,
  handcoins: HandCoins,
};

export const PALETTE = ['#D9962B', '#E0714C', '#3E7BFA', '#8B6B4E', '#9B5DE5', '#00A3A3', '#E0559A', '#25A9B8', '#4C5FD5', '#CF4476', '#B8527A', '#7A7A88', '#2E9E5B', '#2F9E8F', '#8C8270', '#C2A14D'];

/** Pastille ronde colorée avec l'icône de la catégorie. */
export function CategoryIcon({ category, size = 40 }: { category?: Category | null; size?: number }) {
  const Icon = (category && CATEGORY_ICONS[category.icon]) || CircleHelp;
  const color = category?.color ?? 'var(--muted)';
  return (
    <span
      className="grid shrink-0 place-items-center"
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.32,
        background: `color-mix(in srgb, ${color} 18%, transparent)`,
        color,
      }}
      aria-hidden
    >
      <Icon size={size * 0.5} strokeWidth={2.1} />
    </span>
  );
}
