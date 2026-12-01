import {
  Car,
  CreditCard,
  GraduationCap,
  Heart,
  Home,
  MoreHorizontal,
  ShoppingBag,
  Ticket,
  Utensils,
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
      return <Utensils className={className} aria-hidden="true" />;
    case 'Transport':
      return <Car className={className} aria-hidden="true" />;
    case 'Utilities':
      return <Zap className={className} aria-hidden="true" />;
    case 'Shopping':
      return <ShoppingBag className={className} aria-hidden="true" />;
    case 'Housing':
      return <Home className={className} aria-hidden="true" />;
    case 'Healthcare':
      return <Heart className={className} aria-hidden="true" />;
    case 'Education':
      return <GraduationCap className={className} aria-hidden="true" />;
    case 'Entertainment':
      return <Ticket className={className} aria-hidden="true" />;
    case 'Subscriptions':
      return <CreditCard className={className} aria-hidden="true" />;
    case 'Other':
      return <MoreHorizontal className={className} aria-hidden="true" />;
  }
}
