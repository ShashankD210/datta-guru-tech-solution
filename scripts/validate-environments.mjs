import { readFile } from 'node:fs/promises';
import { getAppEnvironment } from '../render-server.js';
import { getDatabaseSslConfig } from '../src/database-ssl.js';

const environments = ['development', 'preproduction', 'production'];

for (const environment of environments) {
  const path = `deployment/environments/website/${environment}.env.example`;
  const contents = await readFile(path, 'utf8');
  const values = Object.fromEntries(
    contents
      .split(/\r?\n/)
      .filter((line) => line && !line.startsWith('#'))
      .map((line) => {
        const separator = line.indexOf('=');
        return [line.slice(0, separator), line.slice(separator + 1)];
      }),
  );

  if (values.APP_ENV !== environment) throw new Error(`${path}: APP_ENV mismatch`);
  if (!/^\d+$/.test(values.PORT || '')) throw new Error(`${path}: PORT must be numeric`);
  if (!values.DATABASE_URL) console.log(`${environment}: DATABASE_URL intentionally requires deployment configuration`);
  if (!['true', 'false'].includes(values.DATABASE_SSL)) throw new Error(`${path}: DATABASE_SSL must be true or false`);
  if (!['true', 'false'].includes(values.DB_MIGRATIONS_ENABLED)) throw new Error(`${path}: DB_MIGRATIONS_ENABLED must be true or false`);
  if (!['true', 'false'].includes(values.TRUST_PROXY)) throw new Error(`${path}: TRUST_PROXY must be true or false`);
  if (environment !== 'development' && values.DATABASE_SSL !== 'true') {
    throw new Error(`${path}: hosted environments require DATABASE_SSL=true`);
  }
  if (environment === 'development' && getDatabaseSslConfig(values) !== false) {
    throw new Error(`${path}: development must allow non-TLS local PostgreSQL`);
  }
  if (environment !== 'development' && getDatabaseSslConfig(values) !== true) {
    throw new Error(`${path}: default hosted TLS configuration is invalid`);
  }
  if (environment !== 'development' && values.DB_MIGRATIONS_ENABLED !== 'false') {
    throw new Error(`${path}: hosted runtime must not run schema migrations`);
  }
  if (getAppEnvironment(values.APP_ENV) !== environment) throw new Error(`${path}: environment validation failed`);
  console.log(`${environment}: PASS`);
}
