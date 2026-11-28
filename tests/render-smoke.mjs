import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { cleanupExpiredRateLimits, createRenderServer, getAppEnvironment, getClientIp } from '../render-server.js';
import { applySchema } from '../src/database.js';
import { getDatabaseSslConfig } from '../src/database-ssl.js';

const [
  mobilePreviewScript,
  androidAppPreview,
  iosAppPreview,
  androidGradleConfig,
  iosDevelopmentConfig,
  iosPreproductionConfig,
  iosProductionConfig,
  websiteDevelopmentConfig,
  websitePreproductionConfig,
  websiteProductionConfig,
  androidPreviewStyles,
  iosPreviewStyles,
  androidAppSource,
  iosAppSource,
  androidManifest,
  androidIcon,
  iosProject,
  iosAppIcon,
  iosBrandLogo,
  mobileSecurityFeatures,
] = await Promise.all([
  readFile(new URL('../mobile-application/preview.js', import.meta.url), 'utf8'),
  readFile(new URL('../mobile-application/android/preview/index.html', import.meta.url), 'utf8'),
  readFile(new URL('../mobile-application/ios/preview/index.html', import.meta.url), 'utf8'),
  readFile(new URL('../mobile-application/android/app/build.gradle.kts', import.meta.url), 'utf8'),
  readFile(new URL('../mobile-application/ios/Configuration/Development.xcconfig', import.meta.url), 'utf8'),
  readFile(new URL('../mobile-application/ios/Configuration/Preproduction.xcconfig', import.meta.url), 'utf8'),
  readFile(new URL('../mobile-application/ios/Configuration/Production.xcconfig', import.meta.url), 'utf8'),
  readFile(new URL('../deployment/environments/website/development.env.example', import.meta.url), 'utf8'),
  readFile(new URL('../deployment/environments/website/preproduction.env.example', import.meta.url), 'utf8'),
  readFile(new URL('../deployment/environments/website/production.env.example', import.meta.url), 'utf8'),
  readFile(new URL('../mobile-application/android/preview/styles.css', import.meta.url), 'utf8'),
  readFile(new URL('../mobile-application/ios/preview/styles.css', import.meta.url), 'utf8'),
  readFile(new URL('../mobile-application/android/app/src/main/java/in/dattaguru/techsolution/MainActivity.kt', import.meta.url), 'utf8'),
  readFile(new URL('../mobile-application/ios/DattaGuruTechSolution/DattaGuruTechSolutionApp.swift', import.meta.url), 'utf8'),
  readFile(new URL('../mobile-application/android/app/src/main/AndroidManifest.xml', import.meta.url), 'utf8'),
  readFile(new URL('../mobile-application/android/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml', import.meta.url), 'utf8'),
  readFile(new URL('../mobile-application/ios/DattaGuruTechSolution.xcodeproj/project.pbxproj', import.meta.url), 'utf8'),
  readFile(new URL('../mobile-application/ios/DattaGuruTechSolution/Assets.xcassets/AppIcon.appiconset/Contents.json', import.meta.url), 'utf8'),
  readFile(new URL('../mobile-application/ios/DattaGuruTechSolution/Assets.xcassets/BrandLogo.imageset/Contents.json', import.meta.url), 'utf8'),
  readFile(new URL('../mobile-application/MOBILE_SECURITY_FEATURES.json', import.meta.url), 'utf8'),
]);
const mobileSecurityFeatureContract = JSON.parse(mobileSecurityFeatures);
assert.equal(getDatabaseSslConfig({ DATABASE_SSL: 'false' }), false);
assert.equal(getDatabaseSslConfig({ DATABASE_SSL: 'true' }), true);
const caConfig = getDatabaseSslConfig({ DATABASE_SSL: 'true', DATABASE_SSL_CA: fileURLToPath(new URL('../package.json', import.meta.url)) });
assert.equal(caConfig.rejectUnauthorized, true);
assert.match(caConfig.ca, /datta-guru-tech-solution/);
assert.deepEqual(mobileSecurityFeatureContract.tiers.map((tier) => tier.name), ['Basic', 'Silver', 'Gold', 'Platinum']);
assert.ok(mobileSecurityFeatureContract.tiers.every((tier) => tier.platforms.includes('android') && tier.platforms.includes('ios')));
assert.match(mobileSecurityFeatures, /SHA-256 fingerprint/);
assert.match(mobileSecurityFeatures, /Centralized reporting and device policy enforcement/);
assert.match(androidAppPreview, /Interactive Android app preview/);
assert.match(androidAppPreview, /<script src="\.\.\/\.\.\/preview\.js\?v=cyber-news-2026-11" defer><\/script>/);
assert.match(androidAppPreview, /data-platform="android"/);
assert.match(androidAppPreview, /Logo_Symbol_Transparent\.png/);
assert.match(androidAppPreview, /class="splash-screen"/);
assert.match(mobilePreviewScript, /splash\.classList\.add\('is-dismissed'\)/);
assert.match(iosAppPreview, /Interactive iOS app preview/);
assert.match(iosAppPreview, /<script src="\.\.\/\.\.\/preview\.js\?v=cyber-news-2026-11" defer><\/script>/);
assert.match(iosAppPreview, /data-platform="ios"/);
assert.match(iosAppPreview, /Logo_Symbol_Transparent\.png/);
assert.match(iosAppPreview, /class="splash-screen"/);
for (const environment of ['development', 'preproduction', 'production']) {
  assert.match(androidGradleConfig, new RegExp(`create\\("${environment}"\\)`));
  assert.match(iosDevelopmentConfig + iosPreproductionConfig + iosProductionConfig, new RegExp(`DATTA_GURU_APP_ENV = ${environment}`));
}
assert.match(iosDevelopmentConfig, /PRODUCT_BUNDLE_IDENTIFIER_BASE = in\.dattaguru\.techsolution\.development/);
assert.match(iosPreproductionConfig, /PRODUCT_BUNDLE_IDENTIFIER_BASE = in\.dattaguru\.techsolution\.preproduction/);
assert.match(iosProductionConfig, /PRODUCT_BUNDLE_IDENTIFIER_BASE = in\.dattaguru\.techsolution$/m);
assert.match(iosProject, /A10000000000000000000016 \/\* Preproduction app \*\//);
assert.match(iosProject, /A10000000000000000000018 \/\* Preproduction\.xcconfig \*\//);
for (const [environment, config] of [
  ['development', websiteDevelopmentConfig],
  ['preproduction', websitePreproductionConfig],
  ['production', websiteProductionConfig],
]) {
  assert.match(config, new RegExp(`APP_ENV=${environment}`));
  assert.match(config, /DATABASE_URL=/);
  assert.match(config, /RATE_LIMIT_SALT=/);
}
for (const [platform, styles] of [['Android', androidPreviewStyles], ['iOS', iosPreviewStyles]]) {
  assert.match(styles, /\.splash-screen\s*\{/);
  assert.match(styles, /@keyframes splash-arrive/);
  assert.match(styles, /prefers-reduced-motion:\s*reduce/);
  assert.match(styles, /\.home-brand\s*\{/);
  assert.match(styles, /content-enter/);
}
assert.match(androidAppSource, /private fun SplashScreen\(\)/);
assert.match(androidAppSource, /AnimatedContent\(/);
assert.match(iosAppSource, /private struct SplashView: View/);
assert.match(iosAppSource, /accessibilityReduceMotion/);
assert.match(mobilePreviewScript, /Annual Maintenance Contracts/);
assert.match(mobilePreviewScript, /Request a consultation/);
assert.match(mobilePreviewScript, /Worldwide Cybersecurity News/);
assert.match(mobilePreviewScript, /generatedPreview/);
assert.match(mobilePreviewScript, /cyber-news-feed\.json/);
assert.match(mobilePreviewScript, /window\.location\.protocol === 'file:'/);
assert.match(androidAppSource, /Cybersecurity News/);
assert.match(iosAppSource, /CybersecurityNewsView/);
assert.match(mobilePreviewScript, /This preview does not use or invent sample testimonials/);
assert.match(androidAppSource, /getLaunchIntentForPackage\("com\.android\.vending"\)/);
assert.match(androidAppSource, /profile picture → Play Protect → Scan/);
assert.match(androidAppSource, /painterResource\(R\.drawable\.logo_symbol\)/);
assert.match(iosAppSource, /VPN & Device Management/);
assert.match(iosAppSource, /Read Apple Platform Security guidance/);
assert.match(iosAppSource, /Image\("BrandLogo"\)/);
assert.match(mobilePreviewScript, /Google Play Protect/);
assert.match(mobilePreviewScript, /cannot inspect other installed apps/);
assert.match(mobilePreviewScript, /Free file safety scanner/);
assert.match(androidAppSource, /Choose a file to scan/);
assert.match(androidAppSource, /OpenMultipleDocuments/);
assert.match(androidAppSource, /Export Gold scan report/);
assert.match(androidAppSource, /Platinum organization support/);
assert.match(androidAppSource, /SHA-256/);
assert.match(iosAppSource, /fileImporter/);
assert.match(iosAppSource, /allowsMultipleSelection: true/);
assert.match(iosAppSource, /ShareLink\(item:/);
assert.match(iosAppSource, /Platinum organization support/);
assert.match(iosAppSource, /SHA-256/);
assert.match(mobilePreviewScript, /Platinum/);
assert.match(androidManifest, /android:icon="@mipmap\/ic_launcher"/);
assert.match(androidIcon, /@drawable\/logo_foreground/);
assert.match(iosProject, /ASSETCATALOG_COMPILER_APPICON_NAME = AppIcon/);
assert.match(iosAppIcon, /"filename" : "AppIcon\.png"/);
assert.match(iosBrandLogo, /"filename" : "Logo_Symbol_Transparent\.png"/);
for (const [platform, source] of [['Android', androidAppSource], ['iOS', iosAppSource]]) {
  for (const tier of ['Basic', 'Silver', 'Gold', 'Platinum']) {
    assert.match(source, new RegExp(`name: "${tier}"|SecurityTier\\("${tier}"`), `${platform} should include the proposed ${tier} plan`);
  }
}
assert.match(androidAppSource, /does not inspect installed apps or claim a clean scan result/);
assert.match(iosAppSource, /cannot inspect other installed apps or run an antivirus scan across the device/);

const schemaQueries = [];
await applySchema({
  async query(sql) {
    schemaQueries.push(sql);
    if (sql.includes('to_regclass')) {
      return {
        rows: [
          {
            enquiries: 'enquiries',
            reviews: 'reviews',
            request_limits: 'request_limits',
            newsletter_subscriptions: 'newsletter_subscriptions',
            newsletter_delivered_items: 'newsletter_delivered_items',
          },
        ],
      };
    }
    return { rows: [] };
  },
});
assert.match(schemaQueries[0], /CREATE TABLE IF NOT EXISTS enquiries/);
assert.match(schemaQueries[1], /to_regclass\('public\.newsletter_delivered_items'\)/);
await assert.rejects(
  applySchema({
    async query(sql) {
      return sql.includes('to_regclass') ? { rows: [{ enquiries: 'enquiries' }] } : { rows: [] };
    },
  }),
  /Database schema verification failed: reviews, request_limits, newsletter_subscriptions, newsletter_delivered_items/,
);

const limits = new Map();
const inserts = [];
const reviewInserts = [];
const rateLimitCleanupBuckets = [];
let databaseAvailable = true;
const pool = {
  async query(sql, values = []) {
    if (sql === 'SELECT 1') {
      if (!databaseAvailable) throw new Error('Database unavailable');
      return { rows: [{ '?column?': 1 }] };
    }
    if (sql.includes('DELETE FROM request_limits')) {
      rateLimitCleanupBuckets.push(values[0]);
      return { rows: [], rowCount: 0 };
    }
    if (sql.includes('INSERT INTO request_limits')) {
      const key = values[0] || 'default';
      const c = (limits.get(key) || 0) + 1;
      limits.set(key, c);
      return { rows: [{ count: c }] };
    }
    if (sql.includes('INSERT INTO enquiries')) {
      inserts.push(values);
      return { rows: [], rowCount: 1 };
    }
    if (sql.includes('FROM reviews')) {
      return {
        rows: [
          {
            id: 'rev-1',
            name: 'Client A',
            company: 'Tech Corp',
            rating: 5,
            comment: 'Excellent infrastructure implementation and prompt support.',
            created_at: new Date().toISOString(),
          },
        ],
      };
    }
    if (sql.includes('INSERT INTO reviews')) {
      reviewInserts.push(values);
      return { rows: [], rowCount: 1 };
    }
    throw new Error(`Unexpected SQL in smoke test: ${sql}`);
  },
};

await cleanupExpiredRateLimits(pool);
assert.equal(rateLimitCleanupBuckets[0], Math.floor(Date.now() / 3600000));
assert.equal(getClientIp({
  headers: { 'x-forwarded-for': '198.51.100.99, 203.0.113.10' },
  socket: { remoteAddress: '127.0.0.1' },
}), '203.0.113.10');
assert.equal(getClientIp({
  headers: { 'x-forwarded-for': '198.51.100.99, invalid' },
  socket: { remoteAddress: '127.0.0.1' },
}), '127.0.0.1');
assert.equal(getClientIp({
  headers: { 'x-forwarded-for': '198.51.100.99' },
  socket: { remoteAddress: '127.0.0.1' },
}, false), '127.0.0.1');
assert.equal(getAppEnvironment('development'), 'development');
assert.equal(getAppEnvironment('preproduction'), 'preproduction');
assert.equal(getAppEnvironment('production'), 'production');
assert.equal(getAppEnvironment(''), 'development');
assert.throws(() => getAppEnvironment('test'), /APP_ENV must be development, preproduction, or production/);

const server = createRenderServer({
  pool,
  rateLimitSalt: 'a'.repeat(32),
  appEnv: 'preproduction',
  newsProvider: async () => ({
    articles: [{ title: 'Test security update', url: 'https://example.com/security-update', source: 'Test Source', region: 'Global', publishedAt: '2026-11-04T00:00:00.000Z' }],
    sources: [{ name: 'Test Source', available: true }],
    updatedAt: '2026-11-04T00:00:00.000Z',
  }),
});
assert.equal(server.headersTimeout, 10_000);
assert.equal(server.requestTimeout, 30_000);
assert.equal(server.keepAliveTimeout, 5_000);
assert.equal(server.maxHeadersCount, 100);
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const body = {
  name: 'Test User',
  email: 'test@example.com',
  phone: '',
  service: 'cloud',
  message: 'Please contact us about cloud support.',
  consent: true,
};
const submit = (data = body, origin = base, forwardedFor = '198.51.100.10, 203.0.113.10') => fetch(`${base}/api/enquiries`, {
  method: 'POST',
  headers: { Origin: origin, 'Content-Type': 'application/json', 'X-Forwarded-For': forwardedFor },
  body: JSON.stringify(data),
});

try {
  let response = await fetch(base);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /text\/html/);
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('strict-transport-security'), 'max-age=31536000');
  response = await fetch(`${base}/scroll-position.js`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /javascript/);
  assert.match(await response.text(), /navigationEntry\?\.type === 'reload'/);
  response = await fetch(base);
  assert.equal(response.status, 200);
  const homepage = await response.text();
  assert.match(homepage, /Request a Consultation/);
  assert.match(homepage, /class="splash-screen" aria-hidden="true"/);
  assert.match(homepage, /<script src="scroll-position\.js"><\/script>/);
  assert.doesNotMatch(homepage, /Project Cost Estimator|id="calculator"|calculator\.js/);
  assert.doesNotMatch(homepage, /<section[^>]*id="staffing"|<h2[^>]*>Technical Staffing<\/h2>/);
  assert.doesNotMatch(homepage, /<h2[^>]*>Indicative FY 2026–27 Pricing<\/h2>/);
  for (const role of ['vendor', 'client', 'customer']) {
    response = await fetch(`${base}/login-${role}.html`);
    assert.equal(response.status, 200, `Missing ${role} login page`);
    const loginPage = await response.text();
    assert.match(loginPage, new RegExp(`<title>${role[0].toUpperCase()}${role.slice(1)} Login`));
    assert.match(loginPage, new RegExp(`data-portal-role="${role}"`));
    assert.match(loginPage, /portal-login\.js/);
    response = await fetch(`${base}/preview/login-${role}.html`);
    assert.equal(response.status, 200, `Missing ${role} preproduction login page`);
  }
  assert.doesNotMatch(homepage, />Pricing<\/a>|Rate Card PDF|Catalog%20%26%20Rate%20Card\.pdf/);
  assert.match(homepage, /styles\.css\?v=compact-reading-2026-11/);
  for (const page of ['company', 'partners', 'services', 'mobile-app', 'clients', 'faq', 'contact', 'privacy', 'cybersecurity-news']) {
    response = await fetch(`${base}/${page}.html`);
    assert.equal(response.status, 200, `Missing main website page: ${page}.html`);
    const pageHtml = await response.text();
    assert.match(pageHtml, /<h1(?:\s[^>]*)?>/);
    for (const navigationPage of ['index.html', 'company.html', 'partners.html', 'services.html', 'cybersecurity-news.html', 'mobile-app.html', 'clients.html', 'faq.html', 'contact.html']) {
      assert.match(pageHtml, new RegExp(`href="(?:\\.\\./)?${navigationPage.replace('.', '\\.')}"`), `${page}.html navigation should link to ${navigationPage}`);
    }
    response = await fetch(`${base}/mobile-app.html`);
    const mobileAppPage = await response.text();
    assert.match(mobileAppPage, /<title>Mobile App \| Datta Guru Tech Solution<\/title>/);
    assert.match(mobileAppPage, /styles\.css\?v=mobile-app-2026-11/);
    assert.match(mobileAppPage, /No signed APK has been published yet/);
    assert.match(mobileAppPage, /No TestFlight or App Store build has been published yet/);
    assert.match(mobileAppPage, /No installation packages are available yet/);
    assert.equal((mobileAppPage.match(/<button[^>]*disabled/g) || []).length, 2);
  }
  response = await fetch(`${base}/services.html`);
  const serviceOverview = await response.text();
  assert.equal((serviceOverview.match(/class="card"><h2>/g) || []).length, 10);
  response = await fetch(`${base}/cybersecurity-news.html`);
  assert.equal(response.status, 200);
  assert.match(await response.text(), /Worldwide security awareness/);
  response = await fetch(`${base}/api/cyber-news`);
  assert.equal(response.status, 200);
  assert.match(await response.text(), /Test security update/);
  response = await fetch(`${base}/contact.html`);
  const contactPage = await response.text();
  assert.match(contactPage, /id="enquiry-form"/);
  assert.match(contactPage, /name="service" required/);
  for (const service of [
    'it-infrastructure-management', 'networking', 'cybersecurity-solutions', 'it-audit-grc',
    'hardware-maintenance', 'software-installation', 'data-center-maintenance',
    'cloud-computing', 'remote-support', 'annual-maintenance-contracts',
  ]) {
    assert.match(contactPage, new RegExp(`<option value="${service}">`));
  }
  assert.equal((contactPage.match(/<select id="enquiry-service"[\s\S]*?<\/select>/)?.[0].match(/<option /g) || []).length, 13);
  response = await fetch(`${base}/clients.html`);
  const clientsPage = await response.text();
  assert.match(clientsPage, /Approval does not imply independent verification/);
  assert.match(clientsPage, /reviews\.js\?v=honest-review-state/);
  assert.match(clientsPage, /id="review-form"/);
  response = await fetch(`${base}/faq.html`);
  assert.equal((await response.text()).match(/class="faq-item"/g)?.length, 7);
  assert.doesNotMatch(homepage, /99\.9%|100%|zero-downtime|guaranteed response times|24 to 48 hours/);
  const reviewsScript = await (await fetch(`${base}/reviews.js?v=honest-review-state`)).text();
  assert.doesNotMatch(reviewsScript, /defaultApprovedReviews|Verified Client/);
  assert.match(reviewsScript, /Client reviews are temporarily unavailable/);
  const servicePages = [
    ['it-infrastructure-management', 'IT Infrastructure Management'],
    ['networking', 'Networking'],
    ['cybersecurity-solutions', 'Cybersecurity Solutions'],
    ['it-audit-grc', 'IT Audit &amp; GRC'],
    ['hardware-maintenance', 'Hardware Maintenance'],
    ['software-installation', 'Installation (Software &amp; Licensing)'],
    ['data-center-maintenance', 'Maintenance (Data Center Operation)'],
    ['cloud-computing', 'Cloud Computing (AWS, Google, Azure)'],
    ['remote-support', 'Remote Support Assistance'],
    ['annual-maintenance-contracts', 'Annual Maintenance Contracts'],
  ];
  for (const [serviceSlug, serviceTitle] of servicePages) {
    assert.match(homepage, new RegExp(`href="services/${serviceSlug}\\.html"`));
    assert.match(serviceOverview, new RegExp(`href="services/${serviceSlug}\\.html"`));

    response = await fetch(`${base}/services/${serviceSlug}.html`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /text\/html/);
    const servicePage = await response.text();
    assert.ok(servicePage.includes(`<h1>${serviceTitle}</h1>`), `Missing service heading: ${serviceTitle}`);
    assert.match(servicePage, /class="splash-screen" aria-hidden="true"/);
    assert.match(servicePage, /styles\.css\?v=compact-reading-2026-11/);
    assert.match(servicePage, /<script src="\.\.\/scroll-position\.js"><\/script>/);
    assert.match(servicePage, /href="\.\.\/mobile-app\.html">Mobile App<\/a>/);
    assert.match(servicePage, /<div class="service-explainer">[\s\S]*?<strong>What it is:<\/strong>[\s\S]*?<strong>Why it matters:<\/strong>[\s\S]*?<strong>How it works:<\/strong>[\s\S]*?<\/div>/);
    assert.match(servicePage, /href="\.\.\/contact\.html#enquiry"/);

    response = await fetch(`${base}/preview/services/${serviceSlug}.html`);
    assert.equal(response.status, 200);
    assert.match(await response.text(), /<div class="service-explainer">[\s\S]*?<strong>What it is:<\/strong>[\s\S]*?<strong>Why it matters:<\/strong>[\s\S]*?<strong>How it works:<\/strong>[\s\S]*?<\/div>/);
  }

  response = await fetch(`${base}/privacy.html`);
  assert.equal(response.status, 200);
  const privacyNotice = await response.text();
  assert.match(privacyNotice, /When you submit an enquiry, we collect your name/);
  assert.match(privacyNotice, /current deployment configuration specifies Oregon, United States/);
  assert.match(privacyNotice, /Enquiry records are not automatically deleted and are managed manually/);

  response = await fetch(`${base}/Datta%20Guru%20Tech%20Solution%20-%20Service%20Catalog%20%26%20Rate%20Card.pdf`);
  assert.equal(response.status, 404);

  response = await fetch(`${base}/preview/`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /text\/html/);
  const preproductionPreview = await response.text();
  assert.match(preproductionPreview, /Request a Consultation/);
  assert.doesNotMatch(preproductionPreview, />Pricing<\/a>|Rate Card PDF|Catalog%20%26%20Rate%20Card\.pdf/);
  for (const page of ['company', 'partners', 'services', 'mobile-app', 'clients', 'faq', 'contact', 'cybersecurity-news']) {
    response = await fetch(`${base}/preview/${page}.html`);
    assert.equal(response.status, 200, `Missing preproduction preview page: ${page}.html`);
    assert.match(await response.text(), /<h1(?:\s[^>]*)?>/);
  }
  response = await fetch(`${base}/preview/mobile-app.html`);
  assert.match(await response.text(), /No TestFlight or App Store build has been published yet/);
  response = await fetch(`${base}/preview/contact.html`);
  assert.match(await response.text(), /id="enquiry-form"/);

  response = await fetch(`${base}/preview/styles.css?v=compact-reading-2026-11`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /text\/css/);

  response = await fetch(`${base}/preview/Datta%20Guru%20Tech%20Solution%20-%20Service%20Catalog%20%26%20Rate%20Card.pdf`);
  assert.equal(response.status, 404);

  response = await fetch(`${base}/api/enquiries`);
  assert.equal(response.status, 405);
  assert.equal(response.headers.get('allow'), 'POST');

  response = await submit(body, 'https://evil.example');
  assert.equal(response.status, 403);
  response = await submit({ ...body, consent: false });
  assert.equal(response.status, 400);
  response = await submit({ ...body, email: 'invalid' });
  assert.equal(response.status, 400);
  const serviceOptions = [
    'it-infrastructure-management', 'networking', 'cybersecurity-solutions', 'it-audit-grc',
    'hardware-maintenance', 'software-installation', 'data-center-maintenance',
    'cloud-computing', 'remote-support', 'annual-maintenance-contracts',
  ];
  for (const [index, service] of serviceOptions.entries()) {
    response = await submit({ ...body, service }, base, `192.0.2.${index + 10}`);
    assert.equal(response.status, 201, `Service option should be accepted: ${service}`);
    assert.equal(inserts.at(-1)[5], service);
  }
  inserts.length = 0;
  response = await fetch(`${base}/api/enquiries`, {
    method: 'POST',
    headers: { Origin: base, 'Content-Type': 'text/plain' },
    body: JSON.stringify(body),
  });
  assert.equal(response.status, 415);
  response = await fetch(`${base}/api/enquiries`, {
    method: 'POST',
    headers: { Origin: base, 'Content-Type': 'application/json' },
    body: '{',
  });
  assert.equal(response.status, 400);
  response = await fetch(`${base}/api/enquiries`, {
    method: 'POST',
    headers: { Origin: base, 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...body, message: 'x'.repeat(9000) }),
  });
  assert.equal(response.status, 413);

  response = await submit({ ...body, website: 'bot.example' });
  assert.equal(response.status, 200);
  assert.equal(inserts.length, 0);

  response = await submit();
  assert.equal(response.status, 201);
  const result = await response.json();
  assert.match(result.reference, /^DG-[A-F0-9]{8}$/);
  assert.equal(inserts.length, 1);
  assert.equal(inserts[0][3], 'test@example.com');

  for (let index = 0; index < 4; index += 1) {
    response = await submit(body, base, '192.0.2.77, 203.0.113.10');
    assert.equal(response.status, 201);
  }
  response = await submit();
  assert.equal(response.status, 429);
  assert.equal(response.headers.get('retry-after'), '3600');
  assert.equal(inserts.length, 5);

  // Test reviews API
  let revRes = await fetch(`${base}/api/reviews`);
  assert.equal(revRes.status, 200);
  const revJson = await revRes.json();
  assert.equal(revJson.ok, true);
  assert.equal(revJson.reviews.length, 1);
  assert.equal(revJson.reviews[0].name, 'Client A');

  const originalQuery = pool.query;
  pool.query = async (sql, values) => {
    if (sql.includes('FROM reviews')) throw new Error('Database unavailable');
    return originalQuery(sql, values);
  };
  revRes = await fetch(`${base}/api/reviews`);
  assert.equal(revRes.status, 503);
  pool.query = originalQuery;

  // Submit a review
  const reviewBody = {
    name: 'Rohit Sharma',
    company: 'Prime Networks',
    rating: 5,
    comment: 'Exceptional service and quick response for our network audit.',
    consent: true,
  };
  revRes = await fetch(`${base}/api/reviews`, {
    method: 'POST',
    headers: { Origin: base, 'Content-Type': 'application/json', 'X-Forwarded-For': '198.51.100.20' },
    body: JSON.stringify(reviewBody),
  });
  assert.equal(revRes.status, 201);
  assert.equal(reviewInserts.length, 1);
  assert.equal(reviewInserts[0][1], 'Rohit Sharma');
  assert.equal(reviewInserts[0][3], 5);

  // Submit invalid review
  revRes = await fetch(`${base}/api/reviews`, {
    method: 'POST',
    headers: { Origin: base, 'Content-Type': 'application/json', 'X-Forwarded-For': '198.51.100.20' },
    body: JSON.stringify({ ...reviewBody, rating: 6 }),
  });
  assert.equal(revRes.status, 400);

  databaseAvailable = false;
  response = await fetch(`${base}/healthz`);
  assert.equal(response.status, 503);
  console.log('PASS: Render site and preproduction preview, headers, APIs, validation, origin, persistence, rate limit, reviews, health check');
} finally {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
}

const productionPreviewServer = createRenderServer({
  pool,
  rateLimitSalt: 'a'.repeat(32),
  appEnv: 'production',
});
await new Promise((resolve) => productionPreviewServer.listen(0, '127.0.0.1', resolve));
const productionPreviewUrl = `http://127.0.0.1:${productionPreviewServer.address().port}/preview/`;
try {
  const response = await fetch(productionPreviewUrl);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /text\/html/);
  const productionPreview = await response.text();
  assert.match(productionPreview, /Request a Consultation/);
  assert.doesNotMatch(productionPreview, />Pricing<\/a>|Rate Card PDF|Catalog%20%26%20Rate%20Card\.pdf/);
  for (const page of ['company', 'partners', 'services', 'clients', 'faq', 'contact']) {
    const pageResponse = await fetch(`${productionPreviewUrl}${page}.html`);
    assert.equal(pageResponse.status, 200, `Missing production preview page: ${page}.html`);
  }
  const productionServicePage = await fetch(`${productionPreviewUrl}services/networking.html`);
  assert.equal(productionServicePage.status, 200);
  assert.match(await productionServicePage.text(), /<h1>Networking<\/h1>/);
  console.log('PASS: Production preview is served from its environment folder');
} finally {
  await new Promise((resolve, reject) => productionPreviewServer.close((error) => error ? reject(error) : resolve()));
}

const developmentPreviewServer = createRenderServer({
  pool,
  rateLimitSalt: 'a'.repeat(32),
  appEnv: 'development',
});
await new Promise((resolve) => developmentPreviewServer.listen(0, '127.0.0.1', resolve));
const developmentPreviewUrl = `http://127.0.0.1:${developmentPreviewServer.address().port}/preview/`;
try {
  const response = await fetch(developmentPreviewUrl);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /text\/html/);
  assert.match(await response.text(), /Request a Consultation/);
  for (const role of ['vendor', 'client', 'customer']) {
    const pageResponse = await fetch(`${developmentPreviewUrl}login-${role}.html`);
    assert.equal(pageResponse.status, 200, `Missing development ${role} login page`);
  }
  console.log('PASS: Development preview is served from its environment folder');
} finally {
  await new Promise((resolve, reject) => developmentPreviewServer.close((error) => error ? reject(error) : resolve()));
}
