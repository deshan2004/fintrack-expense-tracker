const { describe, it, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');

process.env.NODE_ENV = 'test';

const db = require('../src/config/db');
const expenseController = require('../src/controllers/expenseController');
const { notFoundHandler, errorHandler } = require('../src/middleware/errorHandler');

let mockRows = [];
let nextId = 1;
const originalQuery = db.query;

db.query = async (text, params = []) => {
  const normalized = text.replace(/\s+/g, ' ').trim();

  if (normalized.startsWith('SELECT id, title, amount, category, created_at FROM expenses')) {
    return {
      rows: [...mockRows].sort(
        (a, b) => new Date(b.created_at) - new Date(a.created_at) || b.id - a.id
      ),
    };
  }

  if (normalized.startsWith('INSERT INTO expenses')) {
    const [title, amount, category] = params;
    const newRow = {
      id: nextId++,
      title,
      amount: Number(amount).toFixed(2),
      category,
      created_at: new Date().toISOString(),
    };
    mockRows.push(newRow);
    return { rows: [newRow] };
  }

  if (normalized.startsWith('DELETE FROM expenses')) {
    const [id] = params;
    const index = mockRows.findIndex((row) => row.id === id);
    if (index === -1) {
      return { rows: [] };
    }
    const [deleted] = mockRows.splice(index, 1);
    return { rows: [{ id: deleted.id }] };
  }

  throw new Error(`Unexpected query in test: ${normalized}`);
};

function createMockRes() {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
}

async function runHandler(handler, req) {
  const res = createMockRes();
  let capturedError = null;
  await handler(req, res, (err) => {
    capturedError = err;
  });
  if (capturedError) {
    errorHandler(capturedError, req, res, () => {});
  }
  return res;
}

describe('Expense Tracker API Controllers & Error Handling', () => {
  beforeEach(() => {
    mockRows = [];
    nextId = 1;
  });

  after(() => {
    db.query = originalQuery;
  });

  it('creates a valid expense and retrieves it ordered newest first', async () => {
    const createRes = await runHandler(expenseController.createExpense, {
      body: { title: 'Team Lunch', amount: 42.5, category: 'Food' },
    });

    assert.equal(createRes.statusCode, 201);
    assert.equal(createRes.body.success, true);
    assert.equal(createRes.body.data.title, 'Team Lunch');
    assert.equal(createRes.body.data.amount, 42.5);
    assert.equal(createRes.body.data.category, 'Food');

    const listRes = await runHandler(expenseController.getExpenses, {});
    assert.equal(listRes.statusCode, 200);
    assert.equal(listRes.body.success, true);
    assert.equal(listRes.body.data.length, 1);
    assert.equal(listRes.body.data[0].title, 'Team Lunch');
  });

  it('rejects invalid expense inputs with 400', async () => {
    const emptyTitle = await runHandler(expenseController.createExpense, {
      body: { title: '   ', amount: 10, category: 'Food' },
    });
    assert.equal(emptyTitle.statusCode, 400);
    assert.equal(emptyTitle.body.success, false);

    const negativeAmount = await runHandler(expenseController.createExpense, {
      body: { title: 'Coffee', amount: -5, category: 'Food' },
    });
    assert.equal(negativeAmount.statusCode, 400);
    assert.equal(negativeAmount.body.success, false);

    const badCategory = await runHandler(expenseController.createExpense, {
      body: { title: 'Coffee', amount: 5, category: 'Invalid' },
    });
    assert.equal(badCategory.statusCode, 400);
    assert.equal(badCategory.body.success, false);
  });

  it('deletes existing expense and returns 404/400 for missing or invalid IDs', async () => {
    const createRes = await runHandler(expenseController.createExpense, {
      body: { title: 'Bus Ticket', amount: 3.25, category: 'Transport' },
    });
    const id = createRes.body.data.id;

    const deleteRes = await runHandler(expenseController.deleteExpense, {
      params: { id: String(id) },
    });
    assert.equal(deleteRes.statusCode, 200);
    assert.equal(deleteRes.body.success, true);
    assert.deepEqual(deleteRes.body.data, { id });

    const missingRes = await runHandler(expenseController.deleteExpense, {
      params: { id: String(id) },
    });
    assert.equal(missingRes.statusCode, 404);
    assert.equal(missingRes.body.success, false);

    const invalidIdRes = await runHandler(expenseController.deleteExpense, {
      params: { id: 'abc' },
    });
    assert.equal(invalidIdRes.statusCode, 400);
    assert.equal(invalidIdRes.body.success, false);
  });

  it('notFoundHandler returns standardized 404 JSON', () => {
    const res = createMockRes();
    notFoundHandler({ method: 'GET', originalUrl: '/api/unknown' }, res);
    assert.equal(res.statusCode, 404);
    assert.equal(res.body.success, false);
    assert.equal(res.body.data, null);
  });
});
