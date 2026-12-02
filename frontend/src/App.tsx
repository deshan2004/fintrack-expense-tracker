import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  LayoutDashboard,
  Plus,
  RefreshCw,
  X,
} from 'lucide-react';
import { ExpenseForm, type ExpenseDraft } from './components/ExpenseForm';
import { ExpenseList } from './components/ExpenseList';
import { ExpenseSummary } from './components/ExpenseSummary';
import { FinTrackLogo } from './components/FinTrackLogo';
import { CategoryIcon } from './components/CategoryIcon';
import { ApiError, createExpense, deleteExpense, getExpenses } from './services/api';
import type { CreateExpenseDTO, Expense, ExpenseCategory } from './types/expense';
import { CATEGORY_META, formatLkr } from './utils/format';

interface Toast {
  id: number;
  type: 'success' | 'error';
  message: string;
}

type ActivePage = 'dashboard' | 'add';

export function App() {
  const [activePage, setActivePage] = useState<ActivePage>('dashboard');
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<'All' | ExpenseCategory>('All');
  const [draftExpense, setDraftExpense] = useState<ExpenseDraft>({
    title: '',
    amount: 0,
    category: 'Food',
  });
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    const id = Date.now();
    setToast({ id, type, message });
    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 4000);
  }, []);

  const loadExpenses = useCallback(async (showSpinner = true) => {
    if (showSpinner) {
      setIsLoading(true);
    }
    setConnectionError(null);
    try {
      const data = await getExpenses();
      setExpenses(data);
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : 'Failed to load expenses from the server.';
      setConnectionError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isActive = true;

    getExpenses()
      .then((data) => {
        if (!isActive) return;
        setExpenses(data);
        setConnectionError(null);
      })
      .catch((error: unknown) => {
        if (!isActive) return;
        const message =
          error instanceof ApiError
            ? error.message
            : 'Failed to load expenses from the server.';
        setConnectionError(message);
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  async function handleCreateExpense(payload: CreateExpenseDTO): Promise<boolean> {
    setIsSubmitting(true);
    try {
      const created = await createExpense(payload);
      setExpenses((prev) => [created, ...prev]);
      setConnectionError(null);
      setActivePage('dashboard');
      showToast('success', 'Expense added successfully.');
      return true;
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : 'Failed to add expense.';
      showToast('error', message);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDeleteExpense(id: number): Promise<void> {
    setDeletingId(id);
    try {
      await deleteExpense(id);
      setExpenses((prev) => prev.filter((item) => item.id !== id));
      showToast('success', 'Expense deleted.');
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : 'Failed to delete expense.';
      showToast('error', message);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-[#070b14] text-slate-100">
      {/* Deep dark-mode ambient glow mesh behind frosted glass cards */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-28 -left-24 h-[28rem] w-[28rem] rounded-full bg-indigo-600/25 blur-3xl" />
        <div className="absolute top-1/4 -right-24 h-[30rem] w-[30rem] rounded-full bg-violet-600/20 blur-3xl" />
        <div className="absolute -bottom-24 left-1/4 h-[26rem] w-[26rem] rounded-full bg-cyan-500/15 blur-3xl" />
      </div>

      {/* Top Floating Dark Glass Header */}
      <div className="sticky top-0 z-30 px-3.5 pt-3.5 sm:px-6 sm:pt-5">
        <header className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/12 bg-white/[0.06] px-4 py-3 shadow-[0_8px_32px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-2xl backdrop-saturate-150 sm:flex-nowrap sm:px-6">
          <div className="flex items-center gap-3">
            <FinTrackLogo className="h-10 w-10 shrink-0 shadow-md shadow-indigo-500/20" />
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white sm:text-xl">
                FinTrack
              </h1>
              <p className="text-xs text-slate-400">
                Track where your money goes.
              </p>
            </div>
          </div>

          <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end">
            <nav
              aria-label="Primary navigation"
              className="inline-flex items-center gap-1 rounded-xl border border-white/12 bg-white/[0.05] p-1 backdrop-blur-md"
            >
              <button
                type="button"
                onClick={() => setActivePage('dashboard')}
                aria-current={activePage === 'dashboard' ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-150 focus:ring-2 focus:ring-indigo-400 focus:outline-none ${
                  activePage === 'dashboard'
                    ? 'bg-white/15 text-white shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Dashboard</span>
              </button>
              <button
                type="button"
                onClick={() => setActivePage('add')}
                aria-current={activePage === 'add' ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-150 focus:ring-2 focus:ring-indigo-400 focus:outline-none ${
                  activePage === 'add'
                    ? 'bg-gradient-to-r from-indigo-500/90 to-violet-600/90 text-white shadow-sm shadow-indigo-500/25'
                    : 'text-slate-300 hover:bg-white/[0.08] hover:text-white'
                }`}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Expense</span>
              </button>
            </nav>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium backdrop-blur-md ${
                connectionError
                  ? 'border-red-400/30 bg-red-500/15 text-red-300'
                  : 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  connectionError ? 'bg-red-400' : 'bg-emerald-400'
                }`}
                aria-hidden="true"
              />
              <span>{connectionError ? 'Offline' : 'Synced'}</span>
            </span>
          </div>
        </header>
      </div>

      <main className="relative mx-auto w-full max-w-5xl flex-1 space-y-5 px-3.5 py-5 sm:space-y-6 sm:px-6 sm:py-6">
        {connectionError && (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-2xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-200 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-red-400"
                aria-hidden="true"
              />
              <div>
                <p className="font-medium text-red-100">Backend connection error</p>
                <p className="mt-0.5 text-red-300/90">{connectionError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void loadExpenses()}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-red-400/30 bg-white/10 px-3 py-1.5 text-xs font-medium text-red-100 backdrop-blur-md transition-colors hover:bg-white/20 focus:ring-2 focus:ring-red-400 focus:outline-none"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </button>
          </div>
        )}

        {activePage === 'dashboard' ? (
          <>
            <ExpenseSummary
              expenses={expenses}
              isLoading={isLoading}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
            />

            <ExpenseList
              expenses={expenses}
              isLoading={isLoading}
              deletingId={deletingId}
              onDelete={handleDeleteExpense}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
            />
          </>
        ) : (
          <div className="space-y-5">
            <div className="flex items-center justify-start">
              <button
                type="button"
                onClick={() => setActivePage('dashboard')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-medium text-slate-200 shadow-sm backdrop-blur-md transition-all duration-150 hover:border-white/25 hover:bg-white/[0.12] hover:text-white focus:ring-2 focus:ring-indigo-400 focus:outline-none active:scale-95"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Back</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-7">
                <ExpenseForm
                  onSubmit={handleCreateExpense}
                  isSubmitting={isSubmitting}
                  onDraftChange={setDraftExpense}
                />
              </div>

              <aside
                aria-label="Live transaction preview"
                className="space-y-4 lg:col-span-5"
              >
                <div className="rounded-2xl border border-white/12 bg-white/[0.06] p-5 shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-2xl backdrop-saturate-150 sm:p-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-white">Live Preview</h3>
                    <span className="rounded-full border border-indigo-400/30 bg-indigo-500/15 px-2 py-0.5 text-[10px] font-medium text-indigo-300">
                      Real-time
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-400">
                    How this entry will appear in your ledger.
                  </p>

                  <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.05] p-3.5">
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white transition-all duration-200 ${CATEGORY_META[draftExpense.category].iconBg}`}
                      >
                        <CategoryIcon category={draftExpense.category} className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-white">
                          {draftExpense.title || 'e.g. Internet Bill'}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs">
                          <span className={`font-medium ${CATEGORY_META[draftExpense.category].textColor}`}>
                            {draftExpense.category}
                          </span>
                          <span className="text-slate-600" aria-hidden="true">
                            •
                          </span>
                          <span className="text-slate-400">Today</span>
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-sm font-semibold text-white tabular-nums">
                      {formatLkr(draftExpense.amount)}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2.5 border-t border-white/10 pt-4 text-xs">
                    {(() => {
                      const currentTotal = expenses.reduce(
                        (sum, item) => sum + Number(item.amount),
                        0
                      );
                      const projectedTotal = currentTotal + draftExpense.amount;

                      return (
                        <>
                          <div className="flex items-center justify-between text-slate-400">
                            <span>Current total</span>
                            <span className="font-medium text-slate-200 tabular-nums">
                              {formatLkr(currentTotal)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-slate-400">
                            <span>Projected total</span>
                            <span className="font-semibold text-indigo-300 tabular-nums">
                              {formatLkr(projectedTotal)}
                            </span>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </div>
              </aside>
            </div>
          </div>
        )}
      </main>

      {/* Dark Glass Footer */}
      <footer className="relative border-t border-white/10 bg-white/[0.03] backdrop-blur-2xl">
        <div className="mx-auto flex max-w-5xl items-center justify-center px-3.5 py-4 text-xs text-slate-400 sm:px-6">
          <p className="font-medium text-slate-400">
            &copy; {new Date().getFullYear()} FinTrack &middot; Personal Expense Ledger
          </p>
        </div>
      </footer>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-3 bottom-3 left-3 z-50 flex items-center gap-2.5 rounded-xl border border-white/15 bg-slate-900/85 px-4 py-3 text-sm shadow-2xl backdrop-blur-2xl sm:right-4 sm:bottom-4 sm:left-auto sm:max-w-sm"
        >
          {toast.type === 'success' ? (
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-emerald-400"
              aria-hidden="true"
            />
          ) : (
            <AlertCircle
              className="h-4 w-4 shrink-0 text-red-400"
              aria-hidden="true"
            />
          )}
          <span className="text-slate-100">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="ml-auto rounded p-0.5 text-slate-400 hover:text-white focus:outline-none"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
