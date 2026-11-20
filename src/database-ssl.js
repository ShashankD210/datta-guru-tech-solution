import { readFileSync } from 'node:fs';

/** Build the pg SSL option, including an optional on-premises CA file. */
export function getDatabaseSslConfig(env = process.env) {
  if (env.DATABASE_SSL !== 'true') return false;
  if (!env.DATABASE_SSL_CA) return true;

  return {
    rejectUnauthorized: true,
    ca: readFileSync(env.DATABASE_SSL_CA, 'utf8'),
  };
}
