import { access, cp, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { getCyberNews } from '../src/cyber-news.js';

const source = fileURLToPath(new URL('../public/', import.meta.url));
const newsSnapshot = new URL('../public/cyber-news-feed.json', import.meta.url);
const skipNewsRefresh = process.argv.includes('--skip-news-refresh');

if (skipNewsRefresh) {
  console.log('Skipped cybersecurity news refresh; using the committed snapshot.');
} else {
  try {
    const data = await getCyberNews({ forceRefresh: true });
    await writeFile(newsSnapshot, `${JSON.stringify(data, null, 2)}\n`);
    console.log(`Updated cybersecurity news snapshot with ${data.articles.length} articles.`);
  } catch (error) {
    try {
      await access(newsSnapshot);
      console.warn(`Cybersecurity news snapshot was not refreshed: ${error.message}`);
    } catch {
      console.warn(`Cybersecurity news snapshot is unavailable: ${error.message}`);
    }
  }
}

for (const environment of ['development', 'preproduction', 'production']) {
  const destination = fileURLToPath(new URL(`../${environment}/preview/`, import.meta.url));
  await mkdir(destination, { recursive: true });
  await cp(source, destination, { recursive: true, force: true });
  console.log(`Built ${environment} preview at ${destination}`);
}
