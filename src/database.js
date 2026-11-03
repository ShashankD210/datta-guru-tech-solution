import { readFile } from 'node:fs/promises';

export async function applySchema(pool) {
  const schema = await readFile(new URL('../render-schema.sql', import.meta.url), 'utf8');
  await pool.query(schema);

  const result = await pool.query(`
    SELECT
      to_regclass('public.enquiries') AS enquiries,
      to_regclass('public.reviews') AS reviews,
      to_regclass('public.request_limits') AS request_limits
  `);
  const requiredTables = ['enquiries', 'reviews', 'request_limits'];
  const missingTables = requiredTables.filter((tableName) => !result.rows[0]?.[tableName]);
  if (missingTables.length > 0) {
    throw new Error(`Database schema verification failed: ${missingTables.join(', ')}`);
  }
}
