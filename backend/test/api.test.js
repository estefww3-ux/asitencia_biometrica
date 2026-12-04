const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/app');
const { config } = require('../src/config/env');
const { pool } = require('../src/config/database');

test('la API no inventa reconocimiento si el servicio biometrico no esta configurado', async () => {
  const original = {
    url: config.biometricServiceUrl,
    token: config.biometricServiceToken,
    secret: config.biometricReferenceSecret,
    fetch: global.fetch,
  };
  const request = global.fetch.bind(global);
  config.biometricServiceUrl = '';
  config.biometricServiceToken = '';
  config.biometricReferenceSecret = '';

  const server = app.listen(0);
  try {
    await new Promise((resolve) => server.once('listening', resolve));
    const response = await request(`http://127.0.0.1:${server.address().port}/api/asistencias/marcar`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ huella: 'captura-sin-verificar' }),
    });
    assert.equal(response.status, 503);
    assert.match((await response.json()).message, /no esta configurado/);

    config.biometricServiceUrl = 'http://127.0.0.1:5000';
    config.biometricServiceToken = 'test-service-token-long-enough-for-this-test';
    config.biometricReferenceSecret = 'a-test-reference-secret-that-is-long-enough';
    global.fetch = async () => Response.json({ recognized: false });
    const unmatched = await request(`http://127.0.0.1:${server.address().port}/api/asistencias/marcar`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ huella: 'captura-sin-coincidencia' }),
    });
    assert.equal(unmatched.status, 422);
    assert.match((await unmatched.json()).message, /no reconocida/);
  } finally {
    config.biometricServiceUrl = original.url;
    config.biometricServiceToken = original.token;
    config.biometricReferenceSecret = original.secret;
    global.fetch = original.fetch;
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    await pool.end();
  }
});
