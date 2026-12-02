import type { ExpenseCategory } from '../types/expense';

export function formatLkr(amount: number): string {
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return `Rs. ${formatted}`;
}

export function formatExpenseDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfTarget = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round(
    (startOfToday.getTime() - startOfTarget.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export interface CategoryMeta {
  barBg: string;
  iconBg: string;
  textColor: string;
  pillBg: string;
}

const CATEGORY_KEYWORDS: Array<{ category: ExpenseCategory; keywords: string[] }> = [
  {
    category: 'Food',
    keywords: ['lunch', 'dinner', 'breakfast', 'coffee', 'tea', 'food', 'grocery', 'groceries', 'restaurant', 'pizza', 'burger', 'rice', 'meal', 'snack'],
  },
  {
    category: 'Transport',
    keywords: ['uber', 'pickme', 'bus', 'train', 'taxi', 'fuel', 'petrol', 'diesel', 'parking', 'ride', 'flight', 'grab'],
  },
  {
    category: 'Utilities',
    keywords: ['electricity', 'water', 'internet', 'wifi', 'fibre', 'dialog', 'mobitel', 'slt', 'bill', 'gas', 'phone', 'recharge'],
  },
  {
    category: 'Shopping',
    keywords: ['shirt', 'shoes', 'clothes', 'shopping', 'amazon', 'daraz', 'mall', 'bag', 'watch', 'gift'],
  },
  {
    category: 'Housing',
    keywords: ['rent', 'lease', 'apartment', 'house', 'repair', 'maintenance', 'furniture'],
  },
  {
    category: 'Healthcare',
    keywords: ['pharmacy', 'doctor', 'hospital', 'medicine', 'vitamin', 'vitamins', 'dental', 'clinic', 'medical', 'health'],
  },
  {
    category: 'Education',
    keywords: ['course', 'book', 'books', 'tuition', 'udemy', 'coursera', 'exam', 'university', 'campus', 'stationery'],
  },
  {
    category: 'Entertainment',
    keywords: ['movie', 'cinema', 'game', 'games', 'concert', 'ticket', 'tickets', 'party', 'music'],
  },
  {
    category: 'Subscriptions',
    keywords: ['netflix', 'spotify', 'youtube', 'icloud', 'chatgpt', 'subscription', 'membership', 'prime'],
  },
];

export function inferCategoryFromTitle(title: string): ExpenseCategory | null {
  const lower = title.toLowerCase();
  for (const entry of CATEGORY_KEYWORDS) {
    if (entry.keywords.some((kw) => lower.includes(kw))) {
      return entry.category;
    }
  }
  return null;
}

export const CATEGORY_META: Record<ExpenseCategory, CategoryMeta> = {
  Utilities: {
    barBg: 'bg-gradient-to-r from-indigo-500 to-violet-500',
    iconBg: 'bg-gradient-to-br from-indigo-500 to-violet-600 shadow-xs shadow-indigo-500/25',
    textColor: 'text-indigo-600',
    pillBg: 'bg-indigo-50',
  },
  Food: {
    barBg: 'bg-gradient-to-r from-amber-400 to-orange-400',
    iconBg: 'bg-gradient-to-br from-amber-400 to-orange-500 shadow-xs shadow-amber-500/25',
    textColor: 'text-amber-600',
    pillBg: 'bg-amber-50',
  },
  Shopping: {
    barBg: 'bg-gradient-to-r from-violet-500 to-fuchsia-500',
    iconBg: 'bg-gradient-to-br from-violet-500 to-fuchsia-600 shadow-xs shadow-violet-500/25',
    textColor: 'text-violet-600',
    pillBg: 'bg-violet-50',
  },
  Housing: {
    barBg: 'bg-gradient-to-r from-teal-400 to-emerald-500',
    iconBg: 'bg-gradient-to-br from-teal-400 to-emerald-600 shadow-xs shadow-teal-500/25',
    textColor: 'text-teal-600',
    pillBg: 'bg-teal-50',
  },
  Education: {
    barBg: 'bg-gradient-to-r from-blue-500 to-cyan-500',
    iconBg: 'bg-gradient-to-br from-blue-500 to-cyan-600 shadow-xs shadow-blue-500/25',
    textColor: 'text-blue-600',
    pillBg: 'bg-blue-50',
  },
  Subscriptions: {
    barBg: 'bg-gradient-to-r from-orange-400 to-rose-400',
    iconBg: 'bg-gradient-to-br from-orange-400 to-rose-500 shadow-xs shadow-orange-500/25',
    textColor: 'text-orange-600',
    pillBg: 'bg-orange-50',
  },
  Entertainment: {
    barBg: 'bg-gradient-to-r from-pink-400 to-rose-500',
    iconBg: 'bg-gradient-to-br from-pink-400 to-rose-500 shadow-xs shadow-pink-500/25',
    textColor: 'text-pink-600',
    pillBg: 'bg-pink-50',
  },
  Healthcare: {
    barBg: 'bg-gradient-to-r from-rose-400 to-red-500',
    iconBg: 'bg-gradient-to-br from-rose-400 to-red-500 shadow-xs shadow-rose-500/25',
    textColor: 'text-rose-600',
    pillBg: 'bg-rose-50',
  },
  Transport: {
    barBg: 'bg-gradient-to-r from-sky-400 to-blue-500',
    iconBg: 'bg-gradient-to-br from-sky-400 to-blue-500 shadow-xs shadow-sky-500/25',
    textColor: 'text-sky-600',
    pillBg: 'bg-sky-50',
  },
  Other: {
    barBg: 'bg-gradient-to-r from-slate-400 to-slate-500',
    iconBg: 'bg-gradient-to-br from-slate-400 to-slate-600 shadow-xs shadow-slate-500/20',
    textColor: 'text-slate-600',
    pillBg: 'bg-slate-100',
  },
};
