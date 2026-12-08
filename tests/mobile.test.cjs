const { test } = require('node:test');
const assert = require('node:assert/strict');
const { previousView } = require('../.qa/test-build/lib/navigation.js');
const { attachAndroidBack } = require('../.qa/test-build/lib/androidBack.js');

test('Back traverses the PMV from confirmation to home without losing the route', () => {
  let view = 'confirmation';
  const visited = [];
  while (view !== 'home') { view = previousView(view); visited.push(view); }
  assert.deepEqual(visited, ['alternatives', 'incident', 'home']);
  assert.equal(previousView('journey'), 'alternatives');
  assert.equal(previousView('edit'), 'home');
  assert.equal(previousView('home'), 'home');
});

test('Android Back navigates inside the PMV and only minimizes at home', async () => {
  let onBack;
  let minimized = 0;
  let removed = 0;
  let view = 'journey';
  const dispose = attachAndroidBack({
    async addListener(event, callback) {
      assert.equal(event, 'backButton'); onBack = callback;
      return { async remove() { removed++; } };
    },
    async minimizeApp() { minimized++; },
  }, () => {
    if (view === 'home') return false;
    view = previousView(view); return true;
  });
  onBack(); assert.equal(view, 'alternatives'); assert.equal(minimized, 0);
  onBack(); onBack(); assert.equal(view, 'home'); assert.equal(minimized, 0);
  onBack(); assert.equal(minimized, 1);
  dispose(); await Promise.resolve();
  onBack(); assert.equal(minimized, 1); assert.equal(removed, 1);
});

test('Unmount before native registration resolves removes the listener (StrictMode)', async () => {
  let finishRegistration;
  let onBack;
  let removed = 0;
  const dispose = attachAndroidBack({
    addListener(_event, callback) {
      onBack = callback;
      return new Promise(resolve => { finishRegistration = resolve; });
    },
    async minimizeApp() { assert.fail('Disposed listener must not minimize'); },
  }, () => { assert.fail('Disposed listener must not navigate'); });
  dispose(); onBack();
  finishRegistration({ async remove() { removed++; } });
  await Promise.resolve();
  assert.equal(removed, 1);
});
