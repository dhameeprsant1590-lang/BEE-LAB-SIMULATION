import { createServer } from 'node:http';
import { createHmac, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const scrypt = promisify(scryptCallback);
const here = dirname(fileURLToPath(import.meta.url));
function loadEnv() {
  const file = resolve(here, '../.env');
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (match && !match[1].startsWith('#') && process.env[match[1]] === undefined) process.env[match[1]] = match[2].replace(/^(["'])(.*)\1$/, '$2');
  }
}
loadEnv();

export function passwordHash(password, salt = randomBytes(16).toString('hex')) {
  return scrypt(password, salt, 64).then((key) => `scrypt$${salt}$${Buffer.from(key).toString('hex')}`);
}
async function verifyPassword(password, encoded) {
  const [scheme, salt, expectedHex] = (encoded || '').split('$');
  if (scheme !== 'scrypt' || !salt || !/^[a-f0-9]{128}$/i.test(expectedHex || '')) return false;
  const actual = Buffer.from(await scrypt(password, salt, 64));
  const expected = Buffer.from(expectedHex, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
function sign(payload, secret) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const input = `${header}.${body}`;
  return `${input}.${createHmac('sha256', secret).update(input).digest('base64url')}`;
}
function verifyToken(token, secret) {
  try {
    const [head, body, signature] = token.split('.');
    const input = `${head}.${body}`;
    const expected = createHmac('sha256', secret).update(input).digest();
    const actual = Buffer.from(signature, 'base64url');
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return false;
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString());
    return payload.sub === 'owner' && payload.exp > Math.floor(Date.now() / 1000);
  } catch { return false; }
}
function json(res, status, value) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(JSON.stringify(value));
}
async function readBody(req, max = 16_000) {
  let data = '';
  for await (const chunk of req) { data += chunk; if (data.length > max) throw new Error('Request too large'); }
  return JSON.parse(data || '{}');
}
const buckets = new Map();
function allowedRate(key) {
  const now = Date.now(); let item = buckets.get(key);
  if (!item || now - item.started > 60_000) item = { started: now, count: 0 };
  item.count += 1; buckets.set(key, item); return item.count <= 12;
}
export function createAppServer(config = process.env) {
  return createServer(async (req, res) => {
    const origin = req.headers.origin;
    if (origin && origin !== config.FRONTEND_ORIGIN) return json(res, 403, { error: 'Origin not allowed' });
    if (origin) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    }
    if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
    const url = new URL(req.url || '/', 'http://localhost');
    if (req.method === 'GET' && url.pathname === '/health') return json(res, 200, { ok: true, aiConfigured: Boolean(config.OPENAI_API_KEY) });
    if (req.method === 'POST' && url.pathname === '/api/login') {
      if (!allowedRate(`login:${req.socket.remoteAddress}`)) return json(res, 429, { error: 'Too many login attempts. Try again in a minute.' });
      let input; try { input = await readBody(req, 2_000); } catch { return json(res, 400, { error: 'Invalid request body.' }); }
      if (typeof input.password !== 'string' || input.password.length > 256 || !config.AI_USER_PASSWORD_HASH) return json(res, 401, { error: 'Invalid password.' });
      if (!config.SESSION_SECRET || Buffer.byteLength(config.SESSION_SECRET) < 32) return json(res, 503, { error: 'Session signing is not securely configured.' });
      if (!(await verifyPassword(input.password, config.AI_USER_PASSWORD_HASH))) return json(res, 401, { error: 'Invalid password.' });
      const now = Math.floor(Date.now() / 1000);
      return json(res, 200, { accessToken: sign({ sub: 'owner', iat: now, exp: now + 900 }, config.SESSION_SECRET), expiresIn: 900 });
    }
    if (req.method === 'POST' && url.pathname === '/api/ai') {
      const bearer = /^Bearer\s+(.+)$/i.exec(req.headers.authorization || '')?.[1];
      if (!config.SESSION_SECRET || Buffer.byteLength(config.SESSION_SECRET) < 32 || !bearer || !verifyToken(bearer, config.SESSION_SECRET)) return json(res, 401, { error: 'Authentication required.' });
      if (!allowedRate(`ai:${req.socket.remoteAddress}`)) return json(res, 429, { error: 'AI request limit reached. Try again in a minute.' });
      if (!config.OPENAI_API_KEY) return json(res, 503, { error: 'AI service is not configured. Add OPENAI_API_KEY to the backend environment.' });
      let input; try { input = await readBody(req); } catch { return json(res, 400, { error: 'Invalid request body.' }); }
      if (!Array.isArray(input.messages) || input.messages.length < 1 || input.messages.length > 20 || input.messages.some(m => !m || !['user', 'assistant'].includes(m.role) || typeof m.content !== 'string' || !m.content.trim() || m.content.length > 4_000)) return json(res, 400, { error: 'Provide 1–20 valid messages, each no longer than 4,000 characters.' });
      const language = input.language === 'ne' ? 'Nepali' : 'English';
      const system = `You are the BEE LAB electrical engineering tutor. Teach at beginner university level. Explain Ohm's law, Kirchhoff's laws, voltage/current dividers, Thevenin's theorem, Delta-Star transformations, and nodal analysis clearly and step by step when useful. Reply in ${language} unless the user requests another language. Be honest about uncertainty. Never claim an AI-generated calculation was verified by BEE LAB. BEE LAB's deterministic numerical solver is the source of verified numerical results; label any arithmetic you perform as an explanation or estimate, and direct users to the solver for checked results.`;
      try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: { Authorization: `Bearer ${config.OPENAI_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ model: config.OPENAI_MODEL || 'gpt-4o-mini', messages: [{ role: 'system', content: system }, ...input.messages] }), signal: AbortSignal.timeout(45_000) });
        if (!response.ok) { const status = response.status; if (status === 401 || status === 403) return json(res, 502, { error: 'AI provider rejected the backend credentials.' }); if (status === 429) return json(res, 503, { error: 'AI provider is busy. Please try again shortly.' }); return json(res, 502, { error: 'The AI provider could not complete this request.' }); }
        const data = await response.json(); const answer = data.choices?.[0]?.message?.content;
        if (typeof answer !== 'string' || !answer.trim()) return json(res, 502, { error: 'The AI provider returned an empty response.' });
        return json(res, 200, { answer, source: 'ai-generated explanation' });
      } catch { return json(res, 502, { error: 'Could not reach the AI provider. Try again shortly.' }); }
    }
    return json(res, 404, { error: 'Not found.' });
  });
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = createAppServer();
  const port = Number(process.env.PORT || 8787);
  server.listen(port, '0.0.0.0', () => console.log(`BEE LAB AI backend listening on ${port}`));
}
