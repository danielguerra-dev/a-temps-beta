import { test } from 'node:test';
import assert from 'node:assert/strict';
import gtfs from 'gtfs-realtime-bindings';
import { normalizeAlerts, type AlertData } from '../server/providers/gtfs-alerts.ts';
import { fetchFgcAlerts, FGC_PROVIDER } from '../server/providers/fgc.ts';
import { fetchAmbAlerts } from '../server/providers/amb.ts';

// SYNTHETIC fixtures for deterministic unit tests only; never loaded by runtime.
const now = new Date('2026-12-06T12:00:00Z');
const fixture = (): AlertData => ({ header: { gtfsRealtimeVersion: '2.0', timestamp: now.getTime() / 1000 }, entity: [{ id: 'TEST', alert: {
  informedEntity: [{ routeId: 'R', stopId: 'S', trip: { tripId: 'T', directionId: 0, startDate: '20261206' } }],
  activePeriod: [{ start: now.getTime() / 1000, end: now.getTime() / 1000 + 300 }], effect: 'NO_SERVICE',
  headerText: { translation: [{ language: 'es', text: 'Interrupción' }, { language: 'ca', text: 'Interrupci&oacute;' }] },
} }] });

test('normalizes official GTFS semantics, Catalan text, periods, scope and deduplicates', () => {
  const data = fixture(); data.entity!.push(data.entity![0]);
  const feed = normalizeAlerts(data, FGC_PROVIDER, now);
  assert.equal(feed.state, 'fresh'); assert.equal(feed.incidents.length, 1);
  const alert = feed.incidents[0];
  assert.equal(alert.title, 'Interrupció'); assert.equal(alert.namespace, 'fgc');
  assert.equal(alert.severity, 'high'); assert.equal(alert.reliability, 'verified');
  assert.equal(alert.selectors[0].directionId, 0); assert.equal(alert.activePeriods[0].end, '2026-12-06T12:05:00.000Z');
});
test('stale, missing and future timestamps cannot be reported as current', () => {
  const data = fixture();
  data.header!.timestamp = now.getTime() / 1000 - 3600;
  assert.equal(normalizeAlerts(data, FGC_PROVIDER, now).state, 'stale');
  assert.equal(normalizeAlerts(data, FGC_PROVIDER, now).incidents[0].reliability, 'unknown');
  delete data.header!.timestamp;
  assert.equal(normalizeAlerts(data, FGC_PROVIDER, now).state, 'unknown');
  data.header!.timestamp = now.getTime() / 1000 + 3600;
  assert.equal(normalizeAlerts(data, FGC_PROVIDER, now).state, 'unknown');
});
test('does not infer an incident from empty active feed or accept differential as full snapshot', () => {
  const data = fixture(); data.entity = [];
  const feed = normalizeAlerts(data, FGC_PROVIDER, now);
  assert.equal(feed.state, 'fresh'); assert.deepEqual(feed.incidents, []);
  data.header!.incrementality = 'DIFFERENTIAL';
  assert.throws(() => normalizeAlerts(data, FGC_PROVIDER, now), /Differential/);
});
test('provider network failure and malformed protobuf are unavailable, never all clear', async () => {
  const broken = (async () => { throw new Error('offline'); }) as typeof fetch;
  assert.equal((await fetchFgcAlerts(broken, now)).state, 'unavailable');
  const malformed = (async () => new Response('invalid')) as typeof fetch;
  assert.equal((await fetchAmbAlerts(malformed, now)).state, 'unavailable');
});
test('FGC resolves current official file and rejects arbitrary file redirects', async () => {
  const bytes = gtfs.transit_realtime.FeedMessage.encode(gtfs.transit_realtime.FeedMessage.fromObject(fixture())).finish();
  const fetcher = (async (input: string) => input.includes('/records?')
    ? Response.json({ results: [{ file: { url: 'https://dadesobertes.fgc.cat/api/explore/v2.1/catalog/datasets/alerts-gtfs_realtime/files/test' } }] })
    : new Response(bytes)) as typeof fetch;
  assert.equal((await fetchFgcAlerts(fetcher, now)).incidents[0].title, 'Interrupció');
  const untrusted = (async () => Response.json({ results: [{ file: { url: 'http://127.0.0.1/private' } }] })) as typeof fetch;
  assert.equal((await fetchFgcAlerts(untrusted, now)).state, 'unavailable');
});
