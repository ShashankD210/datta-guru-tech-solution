// src/info.js
// Export a simple function that returns basic project information.
// This module does not depend on a database and can be used by API routes
// or other parts of the codebase.

import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

/**
 * Load and parse the project's package.json.
 * @returns {Promise<{name:string, version:string, description?:string}>}
 */
export async function getInfo() {
  const pkgPath = new URL('../package.json', import.meta.url);
  const data = await readFile(pkgPath, 'utf8');
  const { name, version, description } = JSON.parse(data);
  return { name, version, description };
}
