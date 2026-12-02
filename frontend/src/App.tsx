import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, RefreshCw, X } from 'lucide-react';
import { ExpenseForm } from './components/ExpenseForm';
import { ExpenseList } from './components/ExpenseList';
import { ExpenseSummary } from './components/ExpenseSummary';
import { FinTrackLogo } from './components/FinTrackLogo';
import { ApiError, createExpense, deleteExpense, getExpenses } from './services/api';
import type { CreateExpenseDTO, Expense, ExpenseCategory } from './types/expense';

interface Toast {
  id: number;
  type: 'success' | 'error';
  message: string;
}

export function App() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<'All' | ExpenseCategory>('All');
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
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-gradient-to-br from-indigo-200 via-sky-100 to-purple-200 text-slate-900">
      {/* Rich colored ambient mesh so the page is clearly colored and glass cards pop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-24 -left-20 h-[28rem] w-[28rem] rounded-full bg-indigo-400/45 blur-3xl" />
        <div className="absolute top-1/4 -right-20 h-[30rem] w-[30rem] rounded-full bg-violet-400/40 blur-3xl" />
        <div className="absolute -bottom-24 left-1/4 h-[26rem] w-[26rem] rounded-full bg-cyan-300/45 blur-3xl" />
        <div className="absolute right-1/4 bottom-1/4 h-80 w-80 rounded-full bg-fuchsia-300/35 blur-3xl" />
      </div>

      {/* Top Floating Glass Header */}
      <div className="sticky top-0 z-30 px-3.5 pt-3.5 sm:px-6 sm:pt-5">
        <header className="mx-auto flex max-w-5xl items-center justify-between gap-3 rounded-2xl border border-white/70 bg-white/60 px-4 py-3 shadow-[0_8px_32px_rgba(31,38,135,0.10),inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-2xl backdrop-saturate-150 sm:px-6">
          <div className="flex items-center gap-3">
            <FinTrackLogo className="h-10 w-10 shrink-0 shadow-xs" />
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                FinTrack
              </h1>
              <p className="text-xs text-slate-500">
                Track where your money goes.
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium shadow-xs backdrop-blur-md ${
              connectionError
                ? 'border-red-200/80 bg-red-500/10 text-red-700'
                : 'border-emerald-200/80 bg-emerald-500/10 text-emerald-700'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                connectionError ? 'bg-red-500' : 'bg-emerald-500'
              }`}
              aria-hidden="true"
            />
            <span>{connectionError ? 'Offline' : 'Synced'}</span>
          </span>
        </header>
      </div>

      <main className="relative mx-auto w-full max-w-5xl flex-1 space-y-5 px-3.5 py-5 sm:space-y-6 sm:px-6 sm:py-6">

        {connectionError && (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                aria-hidden="true"
              />
              <div>
                <p className="font-medium">Backend connection error</p>
                <p className="mt-0.5 text-red-700">{connectionError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void loadExpenses()}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-red-300 bg-white px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 focus:ring-2 focus:ring-red-500 focus:outline-none"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </button>
          </div>
        )}

        <ExpenseSummary
          expenses={expenses}
          isLoading={isLoading}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <ExpenseForm onSubmit={handleCreateExpense} isSubmitting={isSubmitting} />
          </div>
          <div className="lg:col-span-7">
            <ExpenseList
              expenses={expenses}
              isLoading={isLoading}
              deletingId={deletingId}
              onDelete={handleDeleteExpense}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
            />
          </div>
        </div>
      </main>

      {/* Glass Footer */}
      <footer className="relative border-t border-white/65 bg-white/45 backdrop-blur-2xl backdrop-saturate-150">
        <div className="mx-auto flex max-w-5xl items-center justify-center px-3.5 py-4 text-xs text-slate-500 sm:px-6">
          <p className="font-medium text-slate-600">
            &copy; {new Date().getFullYear()} FinTrack &middot; Personal Expense Ledger
          </p>
        </div>
      </footer>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-3 bottom-3 left-3 z-50 flex items-center gap-2.5 rounded-xl border border-white/80 bg-white/85 px-4 py-3 text-sm shadow-lg ring-1 ring-slate-900/5 backdrop-blur-xl sm:right-4 sm:bottom-4 sm:left-auto sm:max-w-sm"
        >
          {toast.type === 'success' ? (
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
          ) : (
            <AlertCircle
              className="h-4 w-4 shrink-0 text-red-600"
              aria-hidden="true"
            />
          )}
          <span className="text-slate-800">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="ml-1 rounded p-0.5 text-slate-400 hover:text-slate-600 focus:outline-none"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
