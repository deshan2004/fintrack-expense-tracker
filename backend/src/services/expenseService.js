const db = require('../config/db');

const ALLOWED_CATEGORIES = [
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
];

function formatExpense(row) {
  return {
    id: row.id,
    title: row.title,
    amount: Number(row.amount),
    category: row.category,
    created_at: row.created_at,
  };
}

async function getAllExpenses() {
  const result = await db.query(
    `SELECT id, title, amount, category, created_at
     FROM expenses
     ORDER BY created_at DESC, id DESC`
  );
  return result.rows.map(formatExpense);
}

async function createExpense({ title, amount, category }) {
  const result = await db.query(
    `INSERT INTO expenses (title, amount, category)
     VALUES ($1, $2, $3)
     RETURNING id, title, amount, category, created_at`,
    [title, amount, category]
  );
  return formatExpense(result.rows[0]);
}

async function deleteExpense(id) {
  const result = await db.query(
    `DELETE FROM expenses
     WHERE id = $1
     RETURNING id`,
    [id]
  );
  return result.rows[0] || null;
}

module.exports = {
  ALLOWED_CATEGORIES,
  getAllExpenses,
  createExpense,
  deleteExpense,
};
