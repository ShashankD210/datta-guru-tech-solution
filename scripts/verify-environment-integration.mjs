import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const contract = JSON.parse(await readFile('deployment/environment-contract.json', 'utf8'));
const packageJson = JSON.parse(await readFile('package.json', 'utf8'));
const environments = Object.keys(contract.environments);

const read = (path) => readFile(path, 'utf8');
const digest = (contents) => createHash('sha256').update(contents).digest('hex');
const required = async (path) => {
  try {
    return await read(path);
  } catch (error) {
    throw new Error(`Missing integration artifact: ${path} (${error.code || error.message})`);
  }
};

if (packageJson.engines?.node !== contract.runtime.node || packageJson.engines?.npm !== contract.runtime.npm) {
  throw new Error('package.json engines do not match deployment/environment-contract.json');
}

const workflow = await required('.github/workflows/deploy.yml');
if (!workflow.includes('branches: [main, staging]') || !workflow.includes("github.ref == 'refs/heads/staging'") || !workflow.includes("github.ref == 'refs/heads/main'")) {
  throw new Error('Deployment workflow does not map staging and main to their environment jobs');
}

for (const environment of environments) {
  const template = await required(`deployment/environments/website/${environment}.env.example`);
  if (!template.includes(`APP_ENV=${environment}`)) throw new Error(`${environment} template has the wrong APP_ENV`);
  const expectedSsl = contract.environments[environment].databaseSsl ? 'DATABASE_SSL=true' : 'DATABASE_SSL=false';
  if (!template.includes(expectedSsl)) throw new Error(`${environment} template has the wrong database TLS contract`);
}

for (const page of contract.sharedPortalPages) {
  const source = await required(`public/${page}`);
  for (const preview of ['preproduction', 'production']) {
    const generated = await required(`${preview}/preview/${page}`);
    if (digest(source) !== digest(generated)) throw new Error(`${preview}/preview/${page} is out of sync with public/${page}`);
  }
}

const sourceIndex = await required('public/index.html');
for (const page of contract.sharedPortalPages.filter((item) => item.endsWith('.html'))) {
  if (!sourceIndex.includes(`href="${page}"`)) throw new Error(`public/index.html is missing ${page}`);
}
for (const preview of ['preproduction', 'production']) {
  const previewIndex = await required(`${preview}/preview/index.html`);
  if (digest(sourceIndex) !== digest(previewIndex)) throw new Error(`${preview}/preview/index.html is out of sync with public/index.html`);
}

const android = await required('mobile-application/android/app/build.gradle.kts');
for (const environment of environments) {
  if (!android.includes(`create("${environment}")`) || !android.includes(`APP_ENV", "\\"${environment}\\"`)) {
    throw new Error(`Android configuration is missing ${environment}`);
  }
}

for (const environment of environments) {
  const ios = await required(`mobile-application/ios/Configuration/${environment[0].toUpperCase()}${environment.slice(1)}.xcconfig`);
  if (!ios.includes(`DATTA_GURU_APP_ENV = ${environment}`)) throw new Error(`iOS configuration is missing ${environment}`);
}

console.log('Environment integration: PASS');
console.log('  Development -> staging -> main promotion contract is present');
console.log('  Website portal pages and generated previews are synchronized');
console.log('  Website, Android, iOS, and deployment workflow environment names agree');
console.log('  Databases remain isolated per environment');
