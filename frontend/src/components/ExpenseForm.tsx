import { useState, type FormEvent } from 'react';
import { AlertCircle, Loader2, Plus } from 'lucide-react';
import {
  EXPENSE_CATEGORIES,
  type CreateExpenseDTO,
  type ExpenseCategory,
} from '../types/expense';
import { CATEGORY_META, inferCategoryFromTitle } from '../utils/format';
import { CategoryIcon } from './CategoryIcon';

export interface ExpenseDraft {
  title: string;
  amount: number;
  category: ExpenseCategory;
}

interface ExpenseFormProps {
  onSubmit: (expense: CreateExpenseDTO) => Promise<boolean>;
  isSubmitting: boolean;
  onDraftChange?: (draft: ExpenseDraft) => void;
}

interface FormErrors {
  title?: string;
  amount?: string;
  category?: string;
}

const QUICK_AMOUNTS = [500, 1000, 2500, 5000] as const;

export function ExpenseForm({
  onSubmit,
  isSubmitting,
  onDraftChange,
}: ExpenseFormProps) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Food');
  const [hasManualCategory, setHasManualCategory] = useState(false);
  const [isAutoMatched, setIsAutoMatched] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  function emitDraft(nextTitle: string, nextAmount: string, nextCategory: ExpenseCategory) {
    if (!onDraftChange) return;
    const parsed = Number(nextAmount);
    onDraftChange({
      title: nextTitle.trim(),
      amount: Number.isFinite(parsed) && parsed > 0 ? parsed : 0,
      category: nextCategory,
    });
  }

  function validate(): CreateExpenseDTO | null {
    const nextErrors: FormErrors = {};
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      nextErrors.title = 'Please enter a title.';
    } else if (trimmedTitle.length > 255) {
      nextErrors.title = 'Title must be 255 characters or fewer.';
    }

    const parsedAmount = Number(amount);
    if (!amount.trim() || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      nextErrors.amount = 'Enter a valid amount greater than 0.';
    } else if (parsedAmount > 99999999.99) {
      nextErrors.amount = 'Amount cannot exceed 99,999,999.99.';
    }

    if (!EXPENSE_CATEGORIES.includes(category)) {
      nextErrors.category = 'Please select a valid category.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return null;
    }

    return {
      title: trimmedTitle,
      amount: Math.round(parsedAmount * 100) / 100,
      category,
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload = validate();
    if (!payload) return;

    const succeeded = await onSubmit(payload);
    if (succeeded) {
      setTitle('');
      setAmount('');
      setCategory('Food');
      setHasManualCategory(false);
      setIsAutoMatched(false);
      setErrors({});
      emitDraft('', '', 'Food');
    }
  }

  return (
    <section
      aria-label="Add expense"
      className="rounded-2xl border border-white/18 bg-white/[0.10] p-5 shadow-[0_8px_32px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-2xl backdrop-saturate-150 sm:p-6"
    >
      <h2 className="text-base font-semibold text-white">Add expense</h2>
      <p className="mt-0.5 text-sm text-slate-400">Record a new transaction.</p>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="expense-title"
            className="block text-sm font-medium text-slate-300"
          >
            Title
          </label>
          <input
            id="expense-title"
            type="text"
            value={title}
            onChange={(e) => {
              const nextTitle = e.target.value;
              setTitle(nextTitle);
              let nextCategory = category;
              if (!hasManualCategory) {
                const inferred = inferCategoryFromTitle(nextTitle);
                if (inferred) {
                  nextCategory = inferred;
                  setCategory(inferred);
                  setIsAutoMatched(true);
                } else {
                  setIsAutoMatched(false);
                }
              }
              emitDraft(nextTitle, amount, nextCategory);
              if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
            }}
            placeholder="e.g. Internet Bill"
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'expense-title-error' : undefined}
            className={`mt-1.5 block w-full rounded-xl border bg-white/[0.06] px-3.5 py-2.5 text-sm text-white backdrop-blur-md placeholder:text-slate-500 transition-colors focus:bg-white/[0.1] focus:outline-none focus:ring-2 ${
              errors.title
                ? 'border-red-400/60 focus:border-red-400 focus:ring-red-500/20'
                : 'border-white/15 focus:border-indigo-400/70 focus:ring-indigo-500/20'
            } disabled:cursor-not-allowed disabled:opacity-50`}
          />
          {errors.title && (
            <p
              id="expense-title-error"
              className="mt-1.5 flex items-center gap-1.5 text-xs text-red-400"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.title}</span>
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="expense-amount"
            className="block text-sm font-medium text-slate-300"
          >
            Amount
          </label>
          <div
            className={`mt-1.5 flex overflow-hidden rounded-xl border bg-white/[0.06] backdrop-blur-md transition-colors focus-within:bg-white/[0.1] focus-within:ring-2 ${
              errors.amount
                ? 'border-red-400/60 focus-within:border-red-400 focus-within:ring-red-500/20'
                : 'border-white/15 focus-within:border-indigo-400/70 focus-within:ring-indigo-500/20'
            }`}
          >
            <span className="inline-flex items-center border-r border-white/10 bg-white/[0.05] px-3 text-sm font-medium text-slate-300 select-none">
              Rs.
            </span>
            <input
              id="expense-amount"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(e) => {
                const nextAmount = e.target.value;
                setAmount(nextAmount);
                emitDraft(title, nextAmount, category);
                if (errors.amount) setErrors((prev) => ({ ...prev, amount: undefined }));
              }}
              placeholder="0.00"
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.amount)}
              aria-describedby={errors.amount ? 'expense-amount-error' : undefined}
              className="block w-full bg-transparent px-3.5 py-2.5 text-sm text-white tabular-nums placeholder:text-slate-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
          {errors.amount && (
            <p
              id="expense-amount-error"
              className="mt-1.5 flex items-center gap-1.5 text-xs text-red-400"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.amount}</span>
            </p>
          )}
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {QUICK_AMOUNTS.map((preset) => (
              <button
                key={preset}
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  const current = Number(amount);
                  const next = Number.isFinite(current) && current > 0 ? current + preset : preset;
                  const nextStr = String(next);
                  setAmount(nextStr);
                  emitDraft(title, nextStr, category);
                  if (errors.amount) setErrors((prev) => ({ ...prev, amount: undefined }));
                }}
                className="rounded-lg border border-white/15 bg-white/[0.06] px-1.5 py-1.5 text-[11px] font-medium text-slate-300 tabular-nums backdrop-blur-md transition-all duration-150 hover:border-indigo-400/50 hover:bg-indigo-500/20 hover:text-white focus:ring-2 focus:ring-indigo-400 focus:outline-none active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
              >
                +{preset.toLocaleString('en-US')}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="expense-category"
              className="block text-sm font-medium text-slate-300"
            >
              Category
            </label>
            {isAutoMatched && (
              <span className="rounded-full border border-indigo-400/30 bg-indigo-500/15 px-2 py-0.5 text-[10px] font-medium text-indigo-300">
                Auto-detected
              </span>
            )}
          </div>
          <div className="relative mt-1.5">
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
              <CategoryIcon
                category={category}
                className={`h-4 w-4 ${CATEGORY_META[category].textColor}`}
              />
            </span>
            <select
              id="expense-category"
              value={category}
              onChange={(e) => {
                const nextCategory = e.target.value as ExpenseCategory;
                setCategory(nextCategory);
                setHasManualCategory(true);
                setIsAutoMatched(false);
                emitDraft(title, amount, nextCategory);
                if (errors.category) {
                  setErrors((prev) => ({ ...prev, category: undefined }));
                }
              }}
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.category)}
              aria-describedby={errors.category ? 'expense-category-error' : undefined}
              className="block w-full rounded-xl border border-white/15 bg-white/[0.06] py-2.5 pr-3.5 pl-10 text-sm text-white backdrop-blur-md transition-colors [color-scheme:dark] focus:border-indigo-400/70 focus:bg-white/[0.1] focus:ring-2 focus:ring-indigo-500/20 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            >
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat} className="bg-slate-900 text-white">
                  {cat}
                </option>
              ))}
            </select>
          </div>
          {errors.category && (
            <p
              id="expense-category-error"
              className="mt-1.5 flex items-center gap-1.5 text-xs text-red-400"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.category}</span>
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-400/40 bg-gradient-to-r from-indigo-500/90 to-violet-600/90 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 backdrop-blur-md transition-all duration-150 [box-shadow:inset_0_1px_0_rgba(255,255,255,0.3),0_8px_20px_rgba(79,70,229,0.3)] hover:from-indigo-400/95 hover:to-violet-500/95 focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-slate-950 focus:outline-none active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Adding expense...</span>
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add expense</span>
            </>
          )}
        </button>
      </form>
    </section>
  );
}
