import { cp, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('../public/', import.meta.url));

for (const environment of ['production', 'preproduction']) {
  const destination = fileURLToPath(new URL(`../${environment}/preview/`, import.meta.url));
  await mkdir(destination, { recursive: true });
  await cp(source, destination, { recursive: true, force: true });
  console.log(`Built ${environment} preview at ${destination}`);
}
