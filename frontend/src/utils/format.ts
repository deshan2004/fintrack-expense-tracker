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
    barBg: 'bg-indigo-500',
    iconBg: 'bg-indigo-500',
    textColor: 'text-indigo-600',
    pillBg: 'bg-indigo-50',
  },
  Food: {
    barBg: 'bg-amber-400',
    iconBg: 'bg-amber-400',
    textColor: 'text-amber-600',
    pillBg: 'bg-amber-50',
  },
  Shopping: {
    barBg: 'bg-violet-500',
    iconBg: 'bg-violet-500',
    textColor: 'text-violet-600',
    pillBg: 'bg-violet-50',
  },
  Housing: {
    barBg: 'bg-teal-500',
    iconBg: 'bg-teal-500',
    textColor: 'text-teal-600',
    pillBg: 'bg-teal-50',
  },
  Education: {
    barBg: 'bg-blue-500',
    iconBg: 'bg-blue-500',
    textColor: 'text-blue-600',
    pillBg: 'bg-blue-50',
  },
  Subscriptions: {
    barBg: 'bg-orange-400',
    iconBg: 'bg-orange-400',
    textColor: 'text-orange-600',
    pillBg: 'bg-orange-50',
  },
  Entertainment: {
    barBg: 'bg-pink-400',
    iconBg: 'bg-pink-400',
    textColor: 'text-pink-600',
    pillBg: 'bg-pink-50',
  },
  Healthcare: {
    barBg: 'bg-rose-400',
    iconBg: 'bg-rose-400',
    textColor: 'text-rose-600',
    pillBg: 'bg-rose-50',
  },
  Transport: {
    barBg: 'bg-sky-400',
    iconBg: 'bg-sky-400',
    textColor: 'text-sky-600',
    pillBg: 'bg-sky-50',
  },
  Other: {
    barBg: 'bg-slate-400',
    iconBg: 'bg-slate-400',
    textColor: 'text-slate-600',
    pillBg: 'bg-slate-100',
  },
};
