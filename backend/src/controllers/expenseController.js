const expenseService = require('../services/expenseService');
const { AppError } = require('../middleware/errorHandler');

function validateCreateExpenseBody(body) {
  const { title, amount, category } = body || {};

  if (typeof title !== 'string' || title.trim().length === 0) {
    throw new AppError('Title is required and must be a non-empty string.', 400);
  }

  const trimmedTitle = title.trim();
  if (trimmedTitle.length > 255) {
    throw new AppError('Title must not exceed 255 characters.', 400);
  }

  const parsedAmount = typeof amount === 'string' ? Number(amount) : amount;
  if (
    typeof parsedAmount !== 'number' ||
    !Number.isFinite(parsedAmount) ||
    parsedAmount <= 0
  ) {
    throw new AppError('Amount must be a positive number greater than 0.', 400);
  }

  const roundedAmount = Math.round(parsedAmount * 100) / 100;
  if (roundedAmount <= 0 || roundedAmount > 99999999.99) {
    throw new AppError(
      'Amount must be between 0.01 and 99,999,999.99.',
      400
    );
  }

  if (
    typeof category !== 'string' ||
    !expenseService.ALLOWED_CATEGORIES.includes(category.trim())
  ) {
    throw new AppError(
      `Category must be one of: ${expenseService.ALLOWED_CATEGORIES.join(', ')}.`,
      400
    );
  }

  return {
    title: trimmedTitle,
    amount: roundedAmount,
    category: category.trim(),
  };
}

async function getExpenses(req, res, next) {
  try {
    const expenses = await expenseService.getAllExpenses();
    res.status(200).json({
      success: true,
      data: expenses,
      message: 'Expenses retrieved successfully.',
    });
  } catch (error) {
    next(error);
  }
}

async function createExpense(req, res, next) {
  try {
    const validatedInput = validateCreateExpenseBody(req.body);
    const createdExpense = await expenseService.createExpense(validatedInput);

    res.status(201).json({
      success: true,
      data: createdExpense,
      message: 'Expense created successfully.',
    });
  } catch (error) {
    next(error);
  }
}

async function deleteExpense(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError('Expense ID must be a positive integer.', 400);
    }

    const deleted = await expenseService.deleteExpense(id);
    if (!deleted) {
      throw new AppError(`Expense with ID ${id} not found.`, 404);
    }

    res.status(200).json({
      success: true,
      data: { id: deleted.id },
      message: 'Expense deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getExpenses,
  createExpense,
  deleteExpense,
};
