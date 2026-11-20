import pg from 'pg';
import { applySchema } from '../src/database.js';
import { getDatabaseSslConfig } from '../src/database-ssl.js';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL must be configured.');
}

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: getDatabaseSslConfig({ ...process.env, DATABASE_SSL: process.env.DATABASE_SSL || 'true' }),
  max: 1,
});

try {
  await applySchema(pool);
  console.log('Database schema applied and verified.');
} finally {
  await pool.end();
}
