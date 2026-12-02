import test from 'node:test';
import assert from 'node:assert/strict';
import { createAppServer, passwordHash } from '../src/server.mjs';

async function setup(overrides = {}) {
  const hash = await passwordHash('correct horse battery', '00112233445566778899aabbccddeeff');
  const server = createAppServer({ AI_USER_PASSWORD_HASH: hash, SESSION_SECRET: 'test secret with sufficient length', FRONTEND_ORIGIN: 'http://frontend.test', OPENAI_MODEL: 'test-model', ...overrides });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  return { server, base, close: () => new Promise(resolve => server.close(resolve)) };
}
const post = (base, path, data, headers = {}) => fetch(`${base}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(data) });

test('health reports missing provider key without claiming AI is configured', async () => {
  const app = await setup({ OPENAI_API_KEY: '' });
  try { const r = await fetch(`${app.base}/health`); assert.deepEqual(await r.json(), { ok: true, aiConfigured: false }); } finally { await app.close(); }
});
test('rejects incorrect password', async () => {
  const app = await setup();
  try { const r = await post(app.base, '/api/login', { password: 'wrong' }); assert.equal(r.status, 401); } finally { await app.close(); }
});
test('rejects unauthenticated requests and validates authenticated message input', async () => {
  const app = await setup({ OPENAI_API_KEY: 'configured-test-only' });
  try {
    assert.equal((await post(app.base, '/api/ai', { messages: [{ role: 'user', content: 'Hi' }] })).status, 401);
    const login = await post(app.base, '/api/login', { password: 'correct horse battery' });
    const { accessToken } = await login.json();
    assert.equal((await post(app.base, '/api/ai', { messages: [] }, { Authorization: `Bearer ${accessToken}` })).status, 400);
  } finally { await app.close(); }
});
test('returns a clear configuration error for authenticated AI request without API key', async () => {
  const app = await setup({ OPENAI_API_KEY: '' });
  try {
    const login = await post(app.base, '/api/login', { password: 'correct horse battery' });
    const { accessToken } = await login.json();
    const r = await post(app.base, '/api/ai', { messages: [{ role: 'user', content: 'Explain Ohm law' }] }, { Authorization: `Bearer ${accessToken}` });
    assert.equal(r.status, 503); assert.match((await r.json()).error, /not configured/);
  } finally { await app.close(); }
});
test('blocks requests from an unconfigured frontend origin', async () => {
  const app = await setup();
  try { const r = await fetch(`${app.base}/health`, { headers: { Origin: 'https://attacker.example' } }); assert.equal(r.status, 403); } finally { await app.close(); }
});
test('rate limits authenticated AI requests', async () => {
  const app = await setup({ OPENAI_API_KEY: '' });
  try {
    const login = await post(app.base, '/api/login', { password: 'correct horse battery' });
    const { accessToken } = await login.json();
    let last;
    for (let i = 0; i < 13; i += 1) last = await post(app.base, '/api/ai', { messages: [{ role: 'user', content: 'Explain Ohm law' }] }, { Authorization: `Bearer ${accessToken}` });
    assert.equal(last.status, 429);
  } finally { await app.close(); }
});
