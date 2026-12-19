// Runs the Vercel functions in api/ on localhost, for `ng serve` (see proxy.conf.json).
import { existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { parseEnv } from 'node:util';

const PORT = 4301;
const ENV_FILE = new URL('../.env.local', import.meta.url);
const ROUTES = new Set(['github', 'send-message']);
const MAX_BODY = 100_000;

/** Read on every request, so a changed key works without a restart. */
function loadEnv() {
  if (existsSync(ENV_FILE)) Object.assign(process.env, parseEnv(readFileSync(ENV_FILE, 'utf8')));
}

async function readJson(request) {
  let text = '';
  for await (const chunk of request) {
    text += chunk;
    if (text.length > MAX_BODY) throw new Error('Body too large');
  }
  return text ? JSON.parse(text) : undefined;
}

createServer(async (request, response) => {
  const send = (status, body) => {
    response.writeHead(status, { 'Content-Type': 'application/json' });
    response.end(JSON.stringify(body));
  };
  const name = new URL(request.url, 'http://localhost').pathname.replace('/api/', '');
  if (!ROUTES.has(name)) return send(404, { error: 'Not found' });
  try {
    loadEnv();
    request.body = await readJson(request);
    const { default: handler } = await import(`../api/${name}.js`);
    let status = 200;
    const result = {
      status: (code) => ((status = code), result),
      json: (body) => send(status, body),
      setHeader: () => result,
    };
    await handler(request, result);
  } catch (error) {
    send(400, { error: error.message });
  }
}).listen(PORT, '127.0.0.1', () => console.log(`api/ is running on http://localhost:${PORT}`));
