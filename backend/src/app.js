const express = require('express');
const cors = require('cors');
const expenseRoutes = require('./routes/expenseRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

const corsOrigin = process.env.CORS_ORIGIN || '*';
app.use(cors({ origin: corsOrigin }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    data: { status: 'ok' },
    message: 'Service is healthy.',
  });
});

app.use('/api/expenses', expenseRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
