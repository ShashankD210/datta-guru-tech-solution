import assert from 'node:assert/strict';
import { createRenderServer } from '../render-server.js';

let limitCount = 0;
const inserts = [];
let databaseAvailable = true;
const pool = {
  async query(sql, values = []) {
    if (sql === 'SELECT 1') {
      if (!databaseAvailable) throw new Error('Database unavailable');
      return { rows: [{ '?column?': 1 }] };
    }
    if (sql.includes('INSERT INTO request_limits')) {
      limitCount += 1;
      return { rows: [{ count: limitCount }] };
    }
    if (sql.includes('INSERT INTO enquiries')) {
      inserts.push(values);
      return { rows: [], rowCount: 1 };
    }
    throw new Error(`Unexpected SQL in smoke test: ${sql}`);
  },
};

const server = createRenderServer({ pool, rateLimitSalt: 'a'.repeat(32), appEnv: 'test' });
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
const submit = (data = body, origin = base) => fetch(`${base}/api/enquiries`, {
  method: 'POST',
  headers: { Origin: origin, 'Content-Type': 'application/json', 'X-Forwarded-For': '198.51.100.10' },
  body: JSON.stringify(data),
});

try {
  let response = await fetch(base);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /text\/html/);
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.match(await response.text(), /Request a Consultation/);

  response = await fetch(`${base}/api/enquiries`);
  assert.equal(response.status, 405);
  assert.equal(response.headers.get('allow'), 'POST');

  response = await submit(body, 'https://evil.example');
  assert.equal(response.status, 403);
  response = await submit({ ...body, consent: false });
  assert.equal(response.status, 400);
  response = await submit({ ...body, email: 'invalid' });
  assert.equal(response.status, 400);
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
    response = await submit();
    assert.equal(response.status, 201);
  }
  response = await submit();
  assert.equal(response.status, 429);
  assert.equal(response.headers.get('retry-after'), '3600');
  assert.equal(inserts.length, 5);

  databaseAvailable = false;
  response = await fetch(`${base}/healthz`);
  assert.equal(response.status, 503);
  console.log('PASS: Render static hosting, headers, API validation, origin, honeypot, persistence, rate limit, health check');
} finally {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
}
