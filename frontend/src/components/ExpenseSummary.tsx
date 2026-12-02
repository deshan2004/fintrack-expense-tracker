import { useState } from 'react';
import { EXPENSE_CATEGORIES, type Expense, type ExpenseCategory } from '../types/expense';
import { CATEGORY_META, formatLkr } from '../utils/format';

interface ExpenseSummaryProps {
  expenses: Expense[];
  isLoading: boolean;
  selectedCategory?: 'All' | ExpenseCategory;
  onSelectCategory?: (category: 'All' | ExpenseCategory) => void;
}

export function ExpenseSummary({
  expenses,
  isLoading,
  selectedCategory = 'All',
  onSelectCategory,
}: ExpenseSummaryProps) {
  const [hoveredCategory, setHoveredCategory] = useState<ExpenseCategory | null>(null);

  const totalAmount = expenses.reduce((sum, item) => sum + Number(item.amount), 0);
  const averageAmount = expenses.length > 0 ? totalAmount / expenses.length : 0;

  const categoryTotals = EXPENSE_CATEGORIES.map((category) => {
    const amount = expenses
      .filter((item) => item.category === category)
      .reduce((sum, item) => sum + Number(item.amount), 0);
    return {
      category,
      amount,
      percentage: totalAmount > 0 ? (amount / totalAmount) * 100 : 0,
    };
  })
    .filter((entry) => entry.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  const activeCategory =
    hoveredCategory ?? (selectedCategory !== 'All' ? selectedCategory : null);
  const activeEntry = activeCategory
    ? categoryTotals.find((entry) => entry.category === activeCategory) ?? null
    : null;

  function handleCategoryClick(category: ExpenseCategory) {
    if (!onSelectCategory) return;
    onSelectCategory(selectedCategory === category ? 'All' : category);
  }

  return (
    <section
      aria-label="Expense summary"
      className="rounded-2xl border border-white/18 bg-white/[0.10] p-5 shadow-[0_8px_32px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-2xl backdrop-saturate-150 sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-slate-400">Total expenses</p>
          {isLoading ? (
            <div className="mt-2 h-10 w-52 animate-pulse rounded-lg bg-white/10" />
          ) : (
            <p className="mt-1 bg-gradient-to-r from-white via-indigo-100 to-slate-200 bg-clip-text text-3xl font-bold tracking-tight text-transparent tabular-nums sm:text-4xl">
              {formatLkr(totalAmount)}
            </p>
          )}
        </div>

        {!isLoading && (
          <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-3 sm:flex sm:items-center sm:gap-6 sm:border-t-0 sm:pt-0">
            <div>
              <p className="text-xs text-slate-400">Transactions</p>
              <p className="text-sm font-semibold text-slate-100 tabular-nums">
                {expenses.length} {expenses.length === 1 ? 'transaction' : 'transactions'}
              </p>
            </div>
            <div className="border-l border-white/10 pl-4 sm:pl-6">
              <p className="text-xs text-slate-400">Average</p>
              <p className="text-sm font-semibold text-slate-100 tabular-nums">
                {formatLkr(averageAmount)}
              </p>
            </div>
          </div>
        )}
      </div>

      {!isLoading && (
        <div className="mt-5">
          <div className="mb-2 flex min-h-5 items-center justify-between text-xs">
            <span className="font-medium text-slate-400">
              {activeEntry ? (
                <span className="inline-flex items-center gap-1.5 text-slate-200">
                  <span
                    className={`inline-block h-2 w-2 rounded-full ${CATEGORY_META[activeEntry.category].barBg}`}
                    aria-hidden="true"
                  />
                  <span className="font-semibold text-white">{activeEntry.category}:</span>
                  <span className="tabular-nums">{formatLkr(activeEntry.amount)}</span>
                  <span className="text-slate-400 tabular-nums">
                    ({activeEntry.percentage.toFixed(1)}%)
                  </span>
                </span>
              ) : (
                'Spending breakdown'
              )}
            </span>

            {selectedCategory !== 'All' && onSelectCategory && (
              <button
                type="button"
                onClick={() => onSelectCategory('All')}
                className="font-medium text-indigo-300 hover:text-indigo-200 focus:outline-none"
              >
                Show all
              </button>
            )}
          </div>

          <div
            className="flex h-3.5 w-full gap-0.5 overflow-hidden rounded-full bg-white/10"
            role="img"
            aria-label="Category spending breakdown bar"
          >
            {categoryTotals.map((item) => {
              const isDimmed =
                activeCategory !== null && activeCategory !== item.category;

              return (
                <button
                  key={item.category}
                  type="button"
                  onMouseEnter={() => setHoveredCategory(item.category)}
                  onMouseLeave={() => setHoveredCategory(null)}
                  onClick={() => handleCategoryClick(item.category)}
                  style={{ width: `${item.percentage}%` }}
                  className={`${CATEGORY_META[item.category].barBg} h-full transition-all duration-200 first:rounded-l-full last:rounded-r-full hover:brightness-110 focus:outline-none ${
                    isDimmed ? 'opacity-30' : 'opacity-100'
                  } ${onSelectCategory ? 'cursor-pointer' : 'cursor-default'}`}
                  title={`${item.category}: ${formatLkr(item.amount)} (${item.percentage.toFixed(1)}%)`}
                  aria-label={`Filter by ${item.category}`}
                />
              );
            })}
          </div>

          {categoryTotals.length > 0 && (
            <div className="mt-3.5 flex flex-wrap gap-2">
              {categoryTotals.map((item) => {
                const isSelected = selectedCategory === item.category;
                return (
                  <button
                    key={item.category}
                    type="button"
                    onMouseEnter={() => setHoveredCategory(item.category)}
                    onMouseLeave={() => setHoveredCategory(null)}
                    onClick={() => handleCategoryClick(item.category)}
                    className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs backdrop-blur-md transition-all duration-150 focus:ring-2 focus:ring-indigo-400 focus:outline-none active:scale-95 ${
                      isSelected
                        ? 'border-indigo-400/50 bg-indigo-500/25 text-white shadow-sm shadow-indigo-500/20'
                        : 'border-white/15 bg-white/[0.06] text-slate-300 hover:border-white/25 hover:bg-white/[0.12] hover:text-white'
                    }`}
                  >
                    <span
                      className={`inline-block h-2 w-2 rounded-full ${CATEGORY_META[item.category].barBg}`}
                      aria-hidden="true"
                    />
                    <span className="font-medium">{item.category}</span>
                    <span className="text-slate-400 tabular-nums">
                      {Math.round(item.percentage)}%
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
