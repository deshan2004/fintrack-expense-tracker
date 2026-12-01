const { Pool } = require('pg');
const dotenv = require('dotenv');

dotenv.config();

const connectionString = process.env.DATABASE_URL;

if (!connectionString && process.env.NODE_ENV !== 'test') {
  console.warn(
    'Warning: DATABASE_URL is not set. Set DATABASE_URL in backend/.env before starting the server.'
  );
}

const requiresSsl =
  Boolean(connectionString) &&
  (connectionString.includes('sslmode=require') ||
    process.env.NODE_ENV === 'production') &&
  !connectionString.includes('sslmode=disable');

const pool = new Pool({
  connectionString,
  ...(requiresSsl ? { ssl: { rejectUnauthorized: false } } : {}),
});

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err);
});

const CREATE_EXPENSES_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS expenses (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    amount NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
    category VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
  );

  CREATE INDEX IF NOT EXISTS idx_expenses_created_at
    ON expenses (created_at DESC, id DESC);
`;

async function initDatabase() {
  await pool.query(CREATE_EXPENSES_TABLE_SQL);
}

module.exports = {
  pool,
  query: (text, params) => pool.query(text, params),
  initDatabase,
};
