import { test } from 'node:test';
import assert from 'node:assert/strict';
import { api } from '../src/real/api';
// Synthetic stalled network: an unreachable backend must stop the search spinner.
test('API bounds a stalled network request and preserves explicit cancellation', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  t.mock.method(globalThis, 'fetch', (_url: unknown, init: RequestInit) => new Promise((_resolve, reject) => {
    init.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true });
  }));
  const request = api('/api/places?q=Sant');
  const rejected = assert.rejects(request, /ha trigat massa/);
  t.mock.timers.tick(20001); await rejected;
  const controller = new AbortController();
  const cancelled = api('/api/coverage', {}, controller.signal);
  const checked = assert.rejects(cancelled, { name: 'AbortError' });
  controller.abort(); await checked;
});
