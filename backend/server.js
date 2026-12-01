const dotenv = require('dotenv');
const app = require('./src/app');
const { initDatabase, pool } = require('./src/config/db');

dotenv.config();

const PORT = Number(process.env.PORT) || 5001;

async function startServer() {
  try {
    await initDatabase();
    console.log('Database initialized successfully.');

    const server = app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });

    const shutdown = async (signal) => {
      console.log(`\nReceived ${signal}. Shutting down gracefully...`);
      server.close(async () => {
        await pool.end();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
