const { test } = require('node:test');
const assert = require('node:assert/strict');
const { networkFirst, offlineFallback, rememberProviders, cachedProviders } = require('../src/lib/offline-cache.ts');

const memory = () => {
  const data = new Map();
  return { getItem: async (k) => data.get(k) ?? null, setItem: async (k, v) => void data.set(k, v) };
};
const offline = () => Promise.reject(Object.assign(new Error('sin red'), { status: 0 }));

test('network-first saves online data and serves it offline', async () => {
  const store = memory();
  assert.deepEqual(await networkFirst(store, '/catalog/trades', async () => ({ items: [1] })), { items: [1] });
  assert.deepEqual(await networkFirst(store, '/catalog/trades', offline), { items: [1] });
});

test('server errors are not hidden by the local copy', async () => {
  const store = memory();
  await networkFirst(store, 'k', async () => 'viejo');
  await assert.rejects(networkFirst(store, 'k', () => Promise.reject(Object.assign(new Error('404'), { status: 404 }))), /404/);
});

test('provider profiles seen in a list open offline', async () => {
  const store = memory();
  await rememberProviders(store, [{ id: 'p1', name: 'Luis H.', trades: ['Plomería'], zone: 'Centro', ratingAverage: 4.5, bio: 'Fugas' }]);
  const profile = await offlineFallback(store, '/catalog/providers/p1', offline, async () => (await cachedProviders(store)).p1);
  assert.equal(profile.name, 'Luis H.');
  await assert.rejects(offlineFallback(store, '/catalog/providers/p9', offline, async () => (await cachedProviders(store)).p9), /sin red/);
});
