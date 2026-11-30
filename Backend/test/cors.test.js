const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');

process.env.SUPABASE_URL = 'https://example.supabase.co';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-role-key';
process.env.CORS_ORIGIN = 'http://localhost:5173';

const app = require('../src/app');

let baseUrl;
let server;

before(
  () =>
    new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    }),
);

after(
  () =>
    new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    }),
);

test('OPTIONS responde ao preflight da origem permitida', async () => {
  const response = await fetch(`${baseUrl}/auth/login`, {
    headers: {
      'access-control-request-method': 'POST',
      origin: 'http://localhost:5173',
    },
    method: 'OPTIONS',
  });

  assert.equal(response.status, 204);
  assert.equal(
    response.headers.get('access-control-allow-origin'),
    'http://localhost:5173',
  );
  assert.match(
    response.headers.get('access-control-allow-headers'),
    /Authorization/,
  );
});

test('origem não permitida não recebe cabeçalho CORS', async () => {
  const response = await fetch(`${baseUrl}/health`, {
    headers: { origin: 'http://site-desconhecido.com' },
  });

  assert.equal(response.status, 200);
  assert.equal(response.headers.get('access-control-allow-origin'), null);
});
