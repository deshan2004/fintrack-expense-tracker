import type { ApiResponse, CreateExpenseDTO, Expense } from '../types/expense';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ?? '';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status = 500) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;

  let response: Response;
  try {
    response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers ?? {}),
      },
      ...options,
    });
  } catch {
    throw new ApiError(
      'Unable to reach the server. Please verify the backend is running.',
      0
    );
  }

  let payload: ApiResponse<T>;
  try {
    payload = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new ApiError(
      `Unexpected server response (HTTP ${response.status}).`,
      response.status
    );
  }

  if (!response.ok || !payload.success) {
    throw new ApiError(
      payload.message || `Request failed with status ${response.status}.`,
      response.status
    );
  }

  return payload.data;
}

export function getExpenses(): Promise<Expense[]> {
  return request<Expense[]>('/api/expenses');
}

export function createExpense(data: CreateExpenseDTO): Promise<Expense> {
  return request<Expense>('/api/expenses', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function deleteExpense(id: number): Promise<{ id: number }> {
  return request<{ id: number }>(`/api/expenses/${id}`, {
    method: 'DELETE',
  });
}
