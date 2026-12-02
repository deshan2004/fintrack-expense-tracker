import {
  Building2,
  CarFront,
  Clapperboard,
  GraduationCap,
  HeartPulse,
  Layers,
  ShoppingBag,
  Sparkles,
  UtensilsCrossed,
  Zap,
} from 'lucide-react';
import type { ExpenseCategory } from '../types/expense';

interface CategoryIconProps {
  category: ExpenseCategory;
  className?: string;
}

export function CategoryIcon({ category, className = 'h-4 w-4' }: CategoryIconProps) {
  switch (category) {
    case 'Food':
      return <UtensilsCrossed className={className} aria-hidden="true" />;
    case 'Transport':
      return <CarFront className={className} aria-hidden="true" />;
    case 'Utilities':
      return <Zap className={className} aria-hidden="true" />;
    case 'Shopping':
      return <ShoppingBag className={className} aria-hidden="true" />;
    case 'Housing':
      return <Building2 className={className} aria-hidden="true" />;
    case 'Healthcare':
      return <HeartPulse className={className} aria-hidden="true" />;
    case 'Education':
      return <GraduationCap className={className} aria-hidden="true" />;
    case 'Entertainment':
      return <Clapperboard className={className} aria-hidden="true" />;
    case 'Subscriptions':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'Other':
      return <Layers className={className} aria-hidden="true" />;
  }
}
