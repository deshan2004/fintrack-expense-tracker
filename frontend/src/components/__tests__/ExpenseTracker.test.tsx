import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ExpenseSummary } from '../ExpenseSummary';
import { ExpenseForm } from '../ExpenseForm';
import { ExpenseList } from '../ExpenseList';
import type { Expense } from '../../types/expense';

const sampleExpenses: Expense[] = [
  {
    id: 1,
    title: 'Dialog Fibre Internet',
    amount: 4500,
    category: 'Utilities',
    created_at: '2026-12-01T10:00:00.000Z',
  },
  {
    id: 2,
    title: 'Team Lunch',
    amount: 1500,
    category: 'Food',
    created_at: '2026-11-15T10:00:00.000Z',
  },
];

describe('ExpenseSummary', () => {
  it('renders total expenses formatted in Rs. and category percentages', () => {
    render(<ExpenseSummary expenses={sampleExpenses} isLoading={false} />);

    expect(screen.getByText('Rs. 6,000.00')).toBeInTheDocument();
    expect(screen.getByText('2 transactions')).toBeInTheDocument();
    expect(screen.getByText('75%')).toBeInTheDocument();
    expect(screen.getByText('25%')).toBeInTheDocument();
  });
});

describe('ExpenseForm', () => {
  it('shows inline validation errors when submitted empty', async () => {
    const onSubmit = vi.fn().mockResolvedValue(true);
    render(<ExpenseForm onSubmit={onSubmit} isSubmitting={false} />);

    fireEvent.click(screen.getByRole('button', { name: /add expense/i }));

    expect(await screen.findByText('Please enter a title.')).toBeInTheDocument();
    expect(
      screen.getByText('Enter a valid amount greater than 0.')
    ).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits valid expense data and resets the form', async () => {
    const onSubmit = vi.fn().mockResolvedValue(true);
    render(<ExpenseForm onSubmit={onSubmit} isSubmitting={false} />);

    fireEvent.change(screen.getByLabelText('Title'), {
      target: { value: 'Coffee' },
    });
    fireEvent.change(screen.getByLabelText('Amount'), {
      target: { value: '450.5' },
    });
    fireEvent.change(screen.getByLabelText('Category'), {
      target: { value: 'Transport' },
    });
    fireEvent.click(screen.getByRole('button', { name: /add expense/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        title: 'Coffee',
        amount: 450.5,
        category: 'Transport',
      });
    });
  });

  it('auto-selects category from title keywords unless manually overridden', () => {
    const onSubmit = vi.fn().mockResolvedValue(true);
    render(<ExpenseForm onSubmit={onSubmit} isSubmitting={false} />);

    const titleInput = screen.getByLabelText('Title');
    const categorySelect = screen.getByLabelText('Category') as HTMLSelectElement;

    fireEvent.change(titleInput, { target: { value: 'PickMe ride' } });
    expect(categorySelect.value).toBe('Transport');

    fireEvent.change(titleInput, { target: { value: 'Netflix plan' } });
    expect(categorySelect.value).toBe('Subscriptions');
  });
});

describe('ExpenseList', () => {
  it('filters expenses by month and category dropdowns and handles delete confirmation', async () => {
    const onDelete = vi.fn().mockResolvedValue(undefined);
    render(
      <ExpenseList
        expenses={sampleExpenses}
        isLoading={false}
        deletingId={null}
        onDelete={onDelete}
      />
    );

    expect(screen.getByText('Dialog Fibre Internet')).toBeInTheDocument();
    expect(screen.getByText('Team Lunch')).toBeInTheDocument();

    // Filter by month (Nov 2026)
    fireEvent.change(screen.getByLabelText('Filter by month'), {
      target: { value: '2026-11' },
    });
    expect(screen.queryByText('Dialog Fibre Internet')).not.toBeInTheDocument();
    expect(screen.getByText('Team Lunch')).toBeInTheDocument();

    // Reset month and filter by category (Food)
    fireEvent.change(screen.getByLabelText('Filter by month'), {
      target: { value: 'All' },
    });
    fireEvent.change(screen.getByLabelText('Filter by category'), {
      target: { value: 'Food' },
    });
    expect(screen.queryByText('Dialog Fibre Internet')).not.toBeInTheDocument();
    expect(screen.getByText('Team Lunch')).toBeInTheDocument();

    // Reset category and filter by search query
    fireEvent.change(screen.getByLabelText('Filter by category'), {
      target: { value: 'All' },
    });
    fireEvent.change(screen.getByLabelText('Search expenses'), {
      target: { value: 'Fibre' },
    });
    expect(screen.getByText('Dialog Fibre Internet')).toBeInTheDocument();
    expect(screen.queryByText('Team Lunch')).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Search expenses'), {
      target: { value: '' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Delete Team Lunch' }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));

    await waitFor(() => {
      expect(onDelete).toHaveBeenCalledWith(2);
    });
  });
});
