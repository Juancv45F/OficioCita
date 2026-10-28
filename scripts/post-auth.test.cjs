const { test } = require('node:test');
const assert = require('node:assert/strict');
const { resolvePostAuth } = require('../src/lib/post-auth.ts');

function account(role, status) {
  return { role, provider: status ? { status } : null };
}
for (const [role, status, destination] of [
  ['cliente', null, '/perfil'],
  ['admin', null, '/perfil'],
  ['prestador', 'pendiente_documentos', '/registro-prestador'],
  ['prestador', 'requiere_correcciones', '/registro-prestador'],
  ['prestador', 'en_revision', '/perfil'],
  ['prestador', 'verificado', '/perfil'],
  ['prestador', 'rechazado', '/perfil'],
  ['prestador', 'suspendido', '/perfil'],
]) {
  test(`routes ${role}/${status} from server status`, async () => {
    const api = async (path) => { assert.equal(path, '/me'); return account(role, status); };
    assert.equal(await resolvePostAuth(api, null), destination);
  });
}
test('Google provider choice creates an application and rechecks the server', async () => {
  const requests = [];
  const api = async (path, init) => {
    requests.push([path, init?.method]);
    if (path === '/me/become-provider') return { ok: true };
    return requests.length === 1 ? account('cliente') : account('prestador', 'pendiente_documentos');
  };
  assert.equal(await resolvePostAuth(api, 'prestador'), '/registro-prestador');
  assert.deepEqual(requests, [['/me', undefined], ['/me/become-provider', 'POST'], ['/me', undefined]]);
});
test('client-provided role cannot grant admin', async () => {
  const api = async (path) => { assert.equal(path, '/me'); return account('cliente'); };
  assert.equal(await resolvePostAuth(api, 'admin'), '/perfil');
});
test('does not convert existing administrator with provider intent', async () => {
  const api = async (path) => { assert.equal(path, '/me'); return account('admin'); };
  assert.equal(await resolvePostAuth(api, 'prestador'), '/perfil');
});
test('failed conversion leaves the flow retryable instead of entering onboarding', async () => {
  const api = async (path) => {
    if (path === '/me') return account('cliente');
    throw new Error('Connection unavailable');
  };
  await assert.rejects(resolvePostAuth(api, 'prestador'), /Connection unavailable/);
});
