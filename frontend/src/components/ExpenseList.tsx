import { useMemo, useState } from 'react';
import { Loader2, Receipt, Search, Trash2, X } from 'lucide-react';
import {
  EXPENSE_CATEGORIES,
  type Expense,
  type ExpenseCategory,
} from '../types/expense';
import { CATEGORY_META, formatExpenseDate, formatLkr } from '../utils/format';
import { CategoryIcon } from './CategoryIcon';

interface ExpenseListProps {
  expenses: Expense[];
  isLoading: boolean;
  deletingId: number | null;
  onDelete: (id: number) => Promise<void>;
  selectedCategory?: 'All' | ExpenseCategory;
  onSelectCategory?: (category: 'All' | ExpenseCategory) => void;
}

type CategoryFilter = 'All' | ExpenseCategory;

function getMonthKey(isoString: string): string | null {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return null;
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

function formatMonthLabel(monthKey: string): string {
  const [yearStr, monthStr] = monthKey.split('-');
  const date = new Date(Number(yearStr), Number(monthStr) - 1, 1);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function ExpenseList({
  expenses,
  isLoading,
  deletingId,
  onDelete,
  selectedCategory: controlledCategory,
  onSelectCategory,
}: ExpenseListProps) {
  const [internalCategory, setInternalCategory] = useState<CategoryFilter>('All');
  const [selectedMonth, setSelectedMonth] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmingId, setConfirmingId] = useState<number | null>(null);

  const selectedCategory = controlledCategory ?? internalCategory;

  function handleCategoryChange(category: CategoryFilter) {
    if (onSelectCategory) {
      onSelectCategory(category);
    } else {
      setInternalCategory(category);
    }
  }

  const monthOptions = useMemo(() => {
    const keys = new Set<string>();
    const now = new Date();

    for (let i = 0; i < 12; i += 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      keys.add(key);
    }

    for (const expense of expenses) {
      const key = getMonthKey(expense.created_at);
      if (key) keys.add(key);
    }

    return Array.from(keys).sort((a, b) => b.localeCompare(a));
  }, [expenses]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredExpenses = useMemo(() => {
    return expenses.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchesMonth =
        selectedMonth === 'All' || getMonthKey(item.created_at) === selectedMonth;
      const matchesSearch =
        !normalizedQuery ||
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.category.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesMonth && matchesSearch;
    });
  }, [expenses, selectedCategory, selectedMonth, normalizedQuery]);

  const hasActiveFilters =
    selectedCategory !== 'All' || selectedMonth !== 'All' || normalizedQuery.length > 0;

  if (isLoading) {
    return (
      <section
        aria-label="Expense list loading"
        className="rounded-2xl border border-white/18 bg-white/[0.10] p-5 shadow-[0_8px_32px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-2xl backdrop-saturate-150 sm:p-6"
      >
        <div className="mb-5 h-5 w-36 animate-pulse rounded bg-white/10" />
        <div className="space-y-4">
          {[1, 2, 3, 4].map((row) => (
            <div key={row} className="flex items-center justify-between py-2">
              <div className="flex items-center gap-3.5">
                <div className="h-10 w-10 animate-pulse rounded-xl bg-white/10" />
                <div className="space-y-2">
                  <div className="h-4 w-36 animate-pulse rounded bg-white/10" />
                  <div className="h-3 w-24 animate-pulse rounded bg-white/[0.06]" />
                </div>
              </div>
              <div className="h-4 w-20 animate-pulse rounded bg-white/10" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Recent expenses"
      className="rounded-2xl border border-white/18 bg-white/[0.10] p-5 shadow-[0_8px_32px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-2xl backdrop-saturate-150 sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-baseline gap-2">
          <h2 className="text-base font-semibold text-white">Recent expenses</h2>
          <span className="text-xs font-medium text-slate-400 tabular-nums">
            ({filteredExpenses.length})
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <select
            aria-label="Filter by month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="w-full rounded-lg border border-white/15 bg-white/[0.07] px-2.5 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md transition-colors duration-150 [color-scheme:dark] hover:border-white/25 hover:bg-white/[0.12] focus:border-indigo-400/70 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none sm:w-auto"
          >
            <option value="All" className="bg-slate-900 text-white">
              All months
            </option>
            {monthOptions.map((key) => (
              <option key={key} value={key} className="bg-slate-900 text-white">
                {formatMonthLabel(key)}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by category"
            value={selectedCategory}
            onChange={(e) => handleCategoryChange(e.target.value as CategoryFilter)}
            className="w-full rounded-lg border border-white/15 bg-white/[0.07] px-2.5 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md transition-colors duration-150 [color-scheme:dark] hover:border-white/25 hover:bg-white/[0.12] focus:border-indigo-400/70 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none sm:w-auto"
          >
            <option value="All" className="bg-slate-900 text-white">
              All categories
            </option>
            {EXPENSE_CATEGORIES.map((category) => (
              <option key={category} value={category} className="bg-slate-900 text-white">
                {category}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative mt-3.5">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="text"
          aria-label="Search expenses"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by title or category..."
          className="block w-full rounded-xl border border-white/15 bg-white/[0.05] py-2 pr-8 pl-8.5 text-xs text-white backdrop-blur-md placeholder:text-slate-500 transition-colors duration-150 focus:border-indigo-400/70 focus:bg-white/[0.1] focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Clear search"
            className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-white focus:outline-none"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Empty State */}
      {filteredExpenses.length === 0 ? (
        <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-white/15 px-6 py-12 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-slate-300">
            <Receipt className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-white">
            {hasActiveFilters ? 'No matching expenses' : 'No expenses recorded yet'}
          </h3>
          <p className="mt-1 max-w-xs text-xs text-slate-400">
            {hasActiveFilters
              ? 'Try adjusting your search or filter selections.'
              : 'Add your first expense using the form to start tracking your spending.'}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                handleCategoryChange('All');
                setSelectedMonth('All');
                setSearchQuery('');
              }}
              className="mt-3 rounded-lg border border-white/15 bg-white/[0.07] px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md transition-colors hover:bg-white/[0.14] focus:ring-2 focus:ring-indigo-400 focus:outline-none"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <ul className="glass-scroll mt-4 max-h-[360px] divide-y divide-white/10 overflow-y-auto pr-1 sm:max-h-[420px]">
          {filteredExpenses.map((expense) => {
            const isDeleting = deletingId === expense.id;
            const isConfirming = confirmingId === expense.id;
            const meta = CATEGORY_META[expense.category] ?? CATEGORY_META.Other;

            return (
              <li
                key={expense.id}
                className="group flex items-center justify-between gap-2.5 rounded-xl px-2 py-3 transition-all duration-150 hover:bg-white/[0.06] sm:gap-3"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white transition-transform duration-200 group-hover:scale-105 ${meta.iconBg}`}
                  >
                    <CategoryIcon category={expense.category} className="h-5 w-5" />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white">
                      {expense.title}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs">
                      <span className={`font-medium ${meta.textColor}`}>
                        {expense.category}
                      </span>
                      <span className="text-slate-600" aria-hidden="true">
                        •
                      </span>
                      <span className="text-slate-400">
                        {formatExpenseDate(expense.created_at)}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3 sm:gap-4">
                  <span className="text-sm font-semibold text-white tabular-nums">
                    {formatLkr(expense.amount)}
                  </span>

                  {isDeleting ? (
                    <span className="inline-flex h-8 w-8 items-center justify-center text-slate-400">
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    </span>
                  ) : isConfirming ? (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={async () => {
                          setConfirmingId(null);
                          await onDelete(expense.id);
                        }}
                        className="rounded-lg border border-red-400/40 bg-red-500/20 px-2.5 py-1 text-xs font-medium text-red-200 backdrop-blur-md transition-colors hover:bg-red-500/35 focus:ring-2 focus:ring-red-400 focus:outline-none"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmingId(null)}
                        className="rounded-lg border border-white/15 bg-white/[0.06] px-2.5 py-1 text-xs font-medium text-slate-300 backdrop-blur-md transition-colors hover:bg-white/[0.14] focus:ring-2 focus:ring-slate-400 focus:outline-none"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmingId(expense.id)}
                      aria-label={`Delete ${expense.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] text-slate-400 backdrop-blur-sm transition-all duration-150 hover:border-red-400/40 hover:bg-red-500/20 hover:text-red-300 focus:ring-2 focus:ring-red-400 focus:outline-none active:scale-95"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
