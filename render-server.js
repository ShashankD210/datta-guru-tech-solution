import { createHash, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { access } from 'node:fs/promises';
import { createServer } from 'node:http';
import { isIP } from 'node:net';
import { extname, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { applySchema, verifySchema } from './src/database.js';
import { getDatabaseSslConfig } from './src/database-ssl.js';
import { getCyberNews } from './src/cyber-news.js';
import pg from 'pg';

const { Pool } = pg;
const root = fileURLToPath(new URL('./public/', import.meta.url));
const previewRoots = {
  development: fileURLToPath(new URL('./development/preview/', import.meta.url)),
  production: fileURLToPath(new URL('./production/preview/', import.meta.url)),
  preproduction: fileURLToPath(new URL('./preproduction/preview/', import.meta.url)),
};
const maxBodyBytes = 8192;
const allowedServices = new Set([
  'infrastructure', 'cybersecurity', 'grc', 'staffing', 'cloud', 'other',
  'it-infrastructure-management', 'networking', 'cybersecurity-solutions', 'it-audit-grc',
  'hardware-maintenance', 'software-installation', 'data-center-maintenance',
  'cloud-computing', 'remote-support', 'annual-maintenance-contracts',
]);
const mimeTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.pdf': 'application/pdf',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
};
const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests",
  'Strict-Transport-Security': 'max-age=31536000',
};

export async function cleanupExpiredRateLimits(pool) {
  const currentHour = Math.floor(Date.now() / 3600000);
  await pool.query('DELETE FROM request_limits WHERE hour_bucket < $1', [currentHour]);
}

export function getClientIp(request, trustProxy = true) {
  if (!trustProxy) return request.socket.remoteAddress || 'unknown';
  const forwardedFor = request.headers['x-forwarded-for'];
  const forwardedAddresses = typeof forwardedFor === 'string'
    ? forwardedFor.split(',').map((address) => address.trim())
    : [];
  const proxyAddress = forwardedAddresses.at(-1);
  if (proxyAddress && isIP(proxyAddress)) return proxyAddress;
  return request.socket.remoteAddress || 'unknown';
}

export function getAppEnvironment(value = process.env.APP_ENV) {
  const appEnv = value || 'development';
  if (!['development', 'preproduction', 'production'].includes(appEnv)) {
    throw new Error('APP_ENV must be development, preproduction, or production.');
  }
  return appEnv;
}

function respond(response, status, data, headers = {}) {
  response.writeHead(status, {
    ...securityHeaders,
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...headers,
  });
  response.end(JSON.stringify(data));
}

function validEmail(value) {
  return typeof value === 'string' && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isSameOrigin(request) {
  try {
    const origin = new URL(request.headers.origin);
    const forwardedProtocol = request.headers['x-forwarded-proto']?.split(',')[0].trim();
    const protocol = forwardedProtocol || (request.socket.encrypted ? 'https' : 'http');
    return origin.origin === `${protocol}://${request.headers.host}`;
  } catch {
    return false;
  }
}

async function sendNewsletterEmail(config, to, subject, text) {
  if (!config.sendGridApiKey || !config.newsletterFromEmail) {
    throw new Error('Newsletter email delivery is not configured.');
  }
  const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.sendGridApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: to }] }],
      from: { email: config.newsletterFromEmail },
      subject,
      content: [{ type: 'text/plain', value: text }],
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (response.status !== 202) throw new Error(`Newsletter provider returned status ${response.status}.`);
}

async function handleNewsletterSubscribe(request, response, pool, config) {
  if (!isSameOrigin(request)) {
    respond(response, 403, { error: 'Cross-origin submissions are not allowed.' });
    return;
  }
  const body = await readJsonBody(request, response);
  if (!body) return;
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const frequency = body.frequency;
  if (!validEmail(email) || !['immediate', 'daily', 'weekly'].includes(frequency) || body.consent !== true) {
    respond(response, 400, { error: 'Enter a valid email, choose a delivery frequency, and provide consent.' });
    return;
  }
  if (config.rateLimitSalt.length < 24) {
    respond(response, 503, { error: 'Email subscription security configuration incomplete.' });
    return;
  }
  if (!config.sendGridApiKey || !config.newsletterFromEmail || !config.newsletterBaseUrl) {
    respond(response, 503, { error: 'Email subscriptions are not available yet. Newsletter email delivery is not configured.' });
    return;
  }

  const ip = getClientIp(request, config.trustProxy);
  const ipHash = createHash('sha256').update(`${ip}|${config.rateLimitSalt}`).digest('hex');
  const hourBucket = Math.floor(Date.now() / 3600000);
  try {
    const limit = await pool.query(
      `INSERT INTO request_limits (ip_hash, hour_bucket, count)
       VALUES ($1, $2, 1)
       ON CONFLICT (ip_hash, hour_bucket)
       DO UPDATE SET count = request_limits.count + 1
       RETURNING count`,
      [ipHash, hourBucket],
    );
    if (!limit.rows[0] || limit.rows[0].count > 5) {
      respond(response, 429, { error: 'Too many subscription requests. Please try again later.' }, { 'Retry-After': '3600' });
      return;
    }

    const unsubscribeToken = randomBytes(32).toString('base64url');
    const unsubscribeTokenHash = createHash('sha256').update(unsubscribeToken).digest('hex');
    await sendNewsletterEmail(
      config,
      email,
      'You are subscribed to Datta Guru cybersecurity news',
      `You have subscribed to the worldwide cybersecurity news digest (${frequency} delivery).\n\nYou can unsubscribe at any time: ${config.newsletterBaseUrl}/api/newsletter/unsubscribe?token=${unsubscribeToken}\n\nWe share headlines and links to the original publishers.`,
    );
    await pool.query(
      `INSERT INTO newsletter_subscriptions
       (email, frequency, unsubscribe_token_hash, consent_at, status)
       VALUES ($1, $2, $3, $4, 'subscribed')
       ON CONFLICT (email) DO UPDATE SET
         frequency = EXCLUDED.frequency,
         unsubscribe_token_hash = EXCLUDED.unsubscribe_token_hash,
         consent_at = EXCLUDED.consent_at,
         subscribed_at = NOW(),
         status = 'subscribed'`,
      [email, frequency, unsubscribeTokenHash, new Date().toISOString()],
    );
    respond(response, 201, { ok: true, message: 'Subscription saved. Check your email for the welcome message and unsubscribe link.' });
  } catch (error) {
    console.error('Newsletter subscription failure:', error.code || error.name);
    respond(response, 503, { error: 'Unable to complete the subscription. Please try again later.' });
  }
}

async function handleNewsletterUnsubscribe(request, response, pool) {
  const token = new URL(request.url, `http://${request.headers.host || 'localhost'}`).searchParams.get('token') || '';
  if (!/^[\w-]{40,60}$/.test(token)) {
    respond(response, 400, { error: 'This unsubscribe link is invalid or expired.' });
    return;
  }
  const tokenHash = createHash('sha256').update(token).digest('hex');
  try {
    const result = await pool.query(
      `UPDATE newsletter_subscriptions
       SET status = 'unsubscribed'
       WHERE unsubscribe_token_hash = $1 AND status = 'subscribed'
       RETURNING email`,
      [tokenHash],
    );
    response.writeHead(200, {
      ...securityHeaders,
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    response.end(`<!doctype html><html lang="en"><meta charset="utf-8"><title>Email preferences</title><p>${result.rowCount ? 'You have been unsubscribed.' : 'This link is invalid, expired, or already used.'}</p></html>`);
  } catch (error) {
    console.error('Newsletter unsubscribe failure:', error.code || error.name);
    respond(response, 503, { error: 'Unable to update your email preferences. Please try again later.' });
  }
}

async function handleNewsletterDigest(request, response, pool, config, newsProvider) {
  const secret = config.newsletterCronSecret;
  const supplied = request.headers.authorization?.startsWith('Bearer ')
    ? request.headers.authorization.slice(7)
    : '';
  if (!secret || secret.length < 32) {
    respond(response, 503, { error: 'Newsletter dispatch is not configured.' });
    return;
  }
  const expectedBuffer = Buffer.from(secret);
  const suppliedBuffer = Buffer.from(supplied);
  if (expectedBuffer.length !== suppliedBuffer.length || !timingSafeEqual(expectedBuffer, suppliedBuffer)) {
    respond(response, 401, { error: 'Unauthorized.' });
    return;
  }
  const body = await readJsonBody(request, response);
  if (!body) return;
  const frequency = body.frequency;
  if (!['immediate', 'daily', 'weekly'].includes(frequency)) {
    respond(response, 400, { error: 'Choose immediate, daily, or weekly delivery.' });
    return;
  }
  if (!config.sendGridApiKey || !config.newsletterFromEmail) {
    respond(response, 503, { error: 'Newsletter email delivery is not configured.' });
    return;
  }

  try {
    const { articles } = await newsProvider();
    const result = await pool.query(
      `SELECT email FROM newsletter_subscriptions
       WHERE status = 'subscribed' AND frequency = $1
       ORDER BY subscribed_at ASC
       LIMIT 500`,
      [frequency],
    );
    let delivered = 0;
    for (const { email } of result.rows) {
      const alreadyDelivered = await pool.query(
        'SELECT article_url FROM newsletter_delivered_items WHERE email = $1',
        [email],
      );
      const sentUrls = new Set(alreadyDelivered.rows.map(({ article_url: articleUrl }) => articleUrl));
      const newArticles = articles.filter((article) => !sentUrls.has(article.url)).slice(0, 20);
      if (!newArticles.length) continue;

      const text = [
        'Worldwide cybersecurity headlines',
        '',
        ...newArticles.flatMap((article) => [`${article.title} — ${article.source} (${article.region})`, article.url, '']),
        'To unsubscribe, use the link in your subscription welcome email.',
      ].join('\n');
      await sendNewsletterEmail(config, email, 'Cybersecurity news digest', text);
      await pool.query(
        `INSERT INTO newsletter_delivered_items (email, article_url)
         SELECT $1, unnest($2::text[])
         ON CONFLICT (email, article_url) DO NOTHING`,
        [email, newArticles.map(({ url }) => url)],
      );
      delivered += 1;
    }
    respond(response, 200, { ok: true, recipients: delivered, articles: articles.length, frequency });
  } catch (error) {
    console.error('Newsletter digest failure:', error.code || error.name);
    respond(response, 503, { error: 'Unable to send the news digest. Please retry the scheduled dispatch.' });
  }
}

async function readJsonBody(request, response) {
  const contentType = request.headers['content-type']?.split(';')[0].trim();
  if (contentType !== 'application/json') {
    respond(response, 415, { error: 'Expected JSON.' });
    return null;
  }

  const contentLength = Number(request.headers['content-length'] || 0);
  if (contentLength > maxBodyBytes) {
    respond(response, 413, { error: 'Request too large.' });
    return null;
  }

  const chunks = [];
  let bytes = 0;
  for await (const chunk of request) {
    bytes += chunk.length;
    if (bytes > maxBodyBytes) {
      respond(response, 413, { error: 'Request too large.' });
      request.resume();
      return null;
    }
    chunks.push(chunk);
  }

  let body;
  try {
    body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    respond(response, 400, { error: 'Invalid request.' });
    return null;
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    respond(response, 400, { error: 'Invalid request.' });
    return null;
  }
  return body;
}

async function handleEnquiry(request, response, pool, config) {
  const origin = request.headers.origin;
  let sameOrigin = false;
  try {
    const parsedOrigin = new URL(origin);
    const forwardedProtocol = request.headers['x-forwarded-proto']?.split(',')[0].trim();
    const protocol = forwardedProtocol || (request.socket.encrypted ? 'https' : 'http');
    sameOrigin = parsedOrigin.origin === `${protocol}://${request.headers.host}`;
  } catch {
    sameOrigin = false;
  }
  if (!sameOrigin) {
    respond(response, 403, { error: 'Cross-origin submissions are not allowed.' });
    return;
  }

  const body = await readJsonBody(request, response);
  if (!body) return;
  if (body.website) {
    respond(response, 200, { ok: true, reference: 'RECEIVED' });
    return;
  }

  const { name, email, phone = '', service, message, consent } = body;
  if (typeof name !== 'string' || name.trim().length < 2 || name.length > 120 ||
      !validEmail(email) || typeof phone !== 'string' || phone.length > 30 ||
      !allowedServices.has(service) || typeof message !== 'string' ||
      message.trim().length < 10 || message.length > 2000 || consent !== true) {
    respond(response, 400, { error: 'Check all required fields and consent.' });
    return;
  }
  if (config.rateLimitSalt.length < 24) {
    respond(response, 503, { error: 'Enquiry service security configuration incomplete.' });
    return;
  }

  const ip = getClientIp(request, config.trustProxy);
  const ipHash = createHash('sha256').update(`${ip}|${config.rateLimitSalt}`).digest('hex');
  const hourBucket = Math.floor(Date.now() / 3600000);
  const id = randomUUID();
  const reference = `DG-${id.slice(0, 8).toUpperCase()}`;

  try {
    const limit = await pool.query(
      `INSERT INTO request_limits (ip_hash, hour_bucket, count)
       VALUES ($1, $2, 1)
       ON CONFLICT (ip_hash, hour_bucket)
       DO UPDATE SET count = request_limits.count + 1
       RETURNING count`,
      [ipHash, hourBucket],
    );
    if (!limit.rows[0] || limit.rows[0].count > 5) {
      respond(response, 429, { error: 'Too many enquiries. Please try again later.' }, { 'Retry-After': '3600' });
      return;
    }

    await pool.query(
      `INSERT INTO enquiries
       (id, reference, name, email, phone, service, message, consent_at, environment)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [id, reference, name.trim(), email.trim().toLowerCase(), phone.trim(), service,
        message.trim(), new Date().toISOString(), config.appEnv],
    );
    respond(response, 201, { ok: true, reference });
  } catch (error) {
    console.error('PostgreSQL enquiry failure:', error.code || error.name);
    respond(response, 503, { error: 'Unable to save enquiry at this time.' });
  }
}

async function handleGetReviews(request, response, pool) {
  try {
    const result = await pool.query(
      `SELECT id, name, company, rating, comment, created_at
       FROM reviews
       WHERE status = 'approved'
       ORDER BY created_at DESC
       LIMIT 30`,
    );
    respond(response, 200, { ok: true, reviews: result.rows || [] });
  } catch (error) {
    console.error('Fetch reviews failure:', error.code || error.name);
    respond(response, 503, { error: 'Unable to load reviews at this time.' });
  }
}

async function handlePostReview(request, response, pool, config) {
  const origin = request.headers.origin;
  let sameOrigin = false;
  try {
    const parsedOrigin = new URL(origin);
    const forwardedProtocol = request.headers['x-forwarded-proto']?.split(',')[0].trim();
    const protocol = forwardedProtocol || (request.socket.encrypted ? 'https' : 'http');
    sameOrigin = parsedOrigin.origin === `${protocol}://${request.headers.host}`;
  } catch {
    sameOrigin = false;
  }
  if (!sameOrigin) {
    respond(response, 403, { error: 'Cross-origin submissions are not allowed.' });
    return;
  }

  const body = await readJsonBody(request, response);
  if (!body) return;
  if (body.website) {
    respond(response, 200, { ok: true, reference: 'RECEIVED' });
    return;
  }

  const { name, company = '', rating, comment, consent, email = '' } = body;
  const numRating = Number(rating);

  if (
    typeof name !== 'string' || name.trim().length < 2 || name.length > 120 ||
    typeof company !== 'string' || company.length > 120 ||
    (email !== '' && (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254)) ||
    !Number.isInteger(numRating) || numRating < 1 || numRating > 5 ||
    typeof comment !== 'string' || comment.trim().length < 10 || comment.length > 2000 ||
    consent !== true
  ) {
    respond(response, 400, { error: 'Please check all required fields, rating (1-5), and consent.' });
    return;
  }

  if (config.rateLimitSalt.length < 24) {
    respond(response, 503, { error: 'Review service security configuration incomplete.' });
    return;
  }

  const ip = getClientIp(request, config.trustProxy);
  const ipHash = createHash('sha256').update(`review|${ip}|${config.rateLimitSalt}`).digest('hex');
  const hourBucket = Math.floor(Date.now() / 3600000);
  const id = randomUUID();

  try {
    const limit = await pool.query(
      `INSERT INTO request_limits (ip_hash, hour_bucket, count)
       VALUES ($1, $2, 1)
       ON CONFLICT (ip_hash, hour_bucket)
       DO UPDATE SET count = request_limits.count + 1
       RETURNING count`,
      [ipHash, hourBucket],
    );
    if (!limit.rows[0] || limit.rows[0].count > 5) {
      respond(response, 429, { error: 'Too many reviews submitted. Please try again later.' }, { 'Retry-After': '3600' });
      return;
    }

    await pool.query(
      `INSERT INTO reviews
       (id, name, company, rating, comment, consent_at, environment, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending')`,
      [id, name.trim(), company.trim(), numRating, comment.trim(), new Date().toISOString(), config.appEnv],
    );
    try {
      await sendNewsletterEmail(
        config,
        config.reviewNotificationEmail,
        'New review submitted for approval',
        `A new review has been submitted and is awaiting approval.\n\nName: ${name.trim()}\nEmail: ${String(email).trim()}\nCompany: ${company.trim()}\nRating: ${numRating}/5\nComment: ${comment.trim()}\nEnvironment: ${config.appEnv}\nReview ID: ${id}`,
      );
    } catch (mailError) {
      console.error('Review notification email failure:', mailError?.message || mailError);
    }
    respond(response, 201, {
      ok: true,
      message: 'Thank you! Your review has been submitted and will appear once approved by our moderation team.',
    });
  } catch (error) {
    console.error('PostgreSQL review submission failure:', error.code || error.name);
    respond(response, 503, { error: 'Unable to save review at this time.' });
  }
}

async function serveStatic(request, response, pathname, staticRoot = root) {
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    respond(response, 400, { error: 'Invalid path.' });
    return;
  }

  const requestedPath = decodedPath === '/' ? '/index.html' : decodedPath;
  const filePath = resolve(staticRoot, `.${requestedPath}`);
  const relativePath = relative(staticRoot, filePath);
  if (relativePath.startsWith(`..${sep}`) || relativePath === '..') {
    respond(response, 404, { error: 'Not found.' });
    return;
  }

  try {
    await access(filePath);
    const contentType = mimeTypes[extname(filePath).toLowerCase()];
    if (!contentType) {
      respond(response, 404, { error: 'Not found.' });
      return;
    }
    response.writeHead(200, {
      ...securityHeaders,
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=300',
    });
    if (request.method === 'HEAD') {
      response.end();
      return;
    }
    createReadStream(filePath).pipe(response);
  } catch {
    respond(response, 404, { error: 'Not found.' });
  }
}

export function createRenderServer({ pool, rateLimitSalt, appEnv = 'preproduction', previewRoot = previewRoots[appEnv], trustProxy = process.env.TRUST_PROXY !== 'false', sendGridApiKey = process.env.SENDGRID_API_KEY, newsletterFromEmail = process.env.NEWSLETTER_FROM_EMAIL, newsletterBaseUrl = process.env.NEWSLETTER_BASE_URL, newsletterCronSecret = process.env.NEWSLETTER_CRON_SECRET, reviewNotificationEmail = process.env.REVIEW_NOTIFICATION_EMAIL || 'shashank.d@dattaguruit.co.in', newsProvider = getCyberNews } = {}) {
  const config = {
    rateLimitSalt: rateLimitSalt || '',
    appEnv,
    previewRoot,
    trustProxy,
    sendGridApiKey,
    newsletterFromEmail,
    reviewNotificationEmail,
    newsletterBaseUrl,
    newsletterCronSecret,
  };
  const server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
      if (url.pathname === '/healthz') {
          try {
            await pool.query('SELECT 1');
            respond(response, 200, { ok: true });
          } catch (error) {
            console.error('Health check database failure:', error.code || error.name);
            respond(response, 503, { error: 'Database unavailable.' });
          }
          return;
        }
        // New endpoint: return basic project info
        if (url.pathname === '/api/info') {
          if (request.method !== 'GET') {
            respond(response, 405, { error: 'Method not allowed.' }, { Allow: 'GET' });
            return;
          }
          try {
            const { getInfo } = await import('./src/info.js');
            const info = await getInfo();
            respond(response, 200, info);
          } catch (e) {
            console.error('Info endpoint failure:', e?.code || e?.name || 'Error');
            respond(response, 500, { error: 'Failed to load info.' });
          }
          return;
        }
        if (url.pathname === '/api/reviews') {
          if (request.method === 'GET') {
            await handleGetReviews(request, response, pool);
          } else if (request.method === 'POST') {
            await handlePostReview(request, response, pool, config);
          } else {
            respond(response, 405, { error: 'Method not allowed.' }, { Allow: 'GET, POST' });
          }
          return;
        }
      if (url.pathname === '/api/enquiries') {
        if (request.method === 'POST') {
          await handleEnquiry(request, response, pool, config);
        } else {
          respond(response, 405, { error: 'Method not allowed.' }, { Allow: 'POST' });
        }
        return;
      }
      if (url.pathname === '/api/newsletter/subscribe') {
        if (request.method === 'POST') {
          await handleNewsletterSubscribe(request, response, pool, config);
        } else {
          respond(response, 405, { error: 'Method not allowed.' }, { Allow: 'POST' });
        }
        return;
      }
      if (url.pathname === '/api/newsletter/unsubscribe') {
        if (request.method === 'GET') {
          await handleNewsletterUnsubscribe(request, response, pool);
        } else {
          respond(response, 405, { error: 'Method not allowed.' }, { Allow: 'GET' });
        }
        return;
      }
      if (url.pathname === '/api/newsletter/digest') {
        if (request.method === 'POST') {
          await handleNewsletterDigest(request, response, pool, config, newsProvider);
        } else {
          respond(response, 405, { error: 'Method not allowed.' }, { Allow: 'POST' });
        }
        return;
      }
      if (url.pathname === '/api/cyber-news') {
        if (request.method === 'GET') {
          try {
            const news = await newsProvider({ forceRefresh: url.searchParams.get('refresh') === '1' });
            respond(response, 200, news);
          } catch (error) {
            console.error('Cyber news failure:', error.code || error.name);
            respond(response, 503, { error: 'Cybersecurity news feeds are temporarily unavailable.' });
          }
        } else {
          respond(response, 405, { error: 'Method not allowed.' }, { Allow: 'GET' });
        }
        return;
      }
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        respond(response, 405, { error: 'Method not allowed.' }, { Allow: 'GET, HEAD' });
        return;
      }
      if (url.pathname === '/preview') {
        response.writeHead(308, { ...securityHeaders, Location: '/preview/', 'Cache-Control': 'no-store' });
        response.end();
        return;
      }
      if (url.pathname.startsWith('/preview/')) {
        if (!config.previewRoot) {
          respond(response, 404, { error: 'Preview not available for this environment.' });
          return;
        }
        await serveStatic(request, response, url.pathname.slice('/preview'.length), config.previewRoot);
        return;
      }
      await serveStatic(request, response, url.pathname);
    } catch (error) {
      console.error('Render request failure:', error.code || error.name);
      if (!response.headersSent) respond(response, 500, { error: 'Unable to process request.' });
      else response.destroy(error);
    }
  });
  server.headersTimeout = 10_000;
  server.requestTimeout = 30_000;
  server.keepAliveTimeout = 5_000;
  server.maxHeadersCount = 100;
  return server;
}

async function start() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL must be configured.');
  if (!process.env.RATE_LIMIT_SALT || process.env.RATE_LIMIT_SALT.length < 24) {
    throw new Error('RATE_LIMIT_SALT must contain at least 24 characters.');
  }
  const appEnv = getAppEnvironment();

  if (appEnv !== 'development' && process.env.DATABASE_SSL !== 'true') {
    throw new Error('DATABASE_SSL must be true for hosted environments.');
  }
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: getDatabaseSslConfig(),
    max: 10,
  });
  if (process.env.DB_MIGRATIONS_ENABLED === 'true') {
    await applySchema(pool);
  } else {
    await verifySchema(pool);
  }
  await access(root);
  await cleanupExpiredRateLimits(pool);
  const rateLimitCleanupTimer = setInterval(() => {
    cleanupExpiredRateLimits(pool).catch((error) => {
      console.error('Rate-limit cleanup failure:', error.code || error.name);
    });
  }, 5 * 60 * 1000);
  rateLimitCleanupTimer.unref();

  const server = createRenderServer({
    pool,
    rateLimitSalt: process.env.RATE_LIMIT_SALT,
    appEnv,
    trustProxy: process.env.TRUST_PROXY === 'true',
  });
  server.listen(Number(process.env.PORT || 10000), '0.0.0.0', () => {
    console.log(`Render web service listening on port ${process.env.PORT || 10000}`);
  });

  const shutdown = async () => {
    clearInterval(rateLimitCleanupTimer);
    server.close();
    await pool.end();
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  start().catch((error) => {
    console.error('Failed to start Render service:', error.code || error.name);
    process.exitCode = 1;
  });
}
