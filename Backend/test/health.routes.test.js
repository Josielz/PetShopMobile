const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');

process.env.SUPABASE_URL = 'https://example.supabase.co';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-role-key';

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

test('GET /health retorna status ok', async () => {
  const response = await fetch(`${baseUrl}/health`);

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok' });
});

test('rota inexistente retorna 404', async () => {
  const response = await fetch(`${baseUrl}/rota-que-nao-existe`);

  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), {
    message: 'Rota não encontrada.',
  });
});
