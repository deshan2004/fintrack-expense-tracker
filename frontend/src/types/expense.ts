export const EXPENSE_CATEGORIES = [
  'Food',
  'Transport',
  'Utilities',
  'Shopping',
  'Housing',
  'Healthcare',
  'Education',
  'Entertainment',
  'Subscriptions',
  'Other',
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export interface Expense {
  id: number;
  title: string;
  amount: number;
  category: ExpenseCategory;
  created_at: string;
}

export interface CreateExpenseDTO {
  title: string;
  amount: number;
  category: ExpenseCategory;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
}
