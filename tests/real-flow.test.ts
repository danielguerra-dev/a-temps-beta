// SYNTHETIC FIXTURES ONLY: these tests do not represent observed transport incidents.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Incident, IncidentFeed, Itinerary, SavedJourney } from '../shared/types';
import { matchIncident, findImpacts, filterAlternatives, notificationCandidates } from '../server/matching';
import { journeys, place, planRequest } from '../server/validation';
import { readRealRoutes, writeRealRoutes } from '../src/real/storage';

const now = Date.parse('2026-12-06T09:00:00Z');
const a = { id: 'fgc:A', name: 'Test A', lat: 41.4, lon: 2.1 };
const b = { id: 'fgc:B', name: 'Test B', lat: 41.41, lon: 2.11 };
const route: Itinerary = {
  id: 'fixture', from: a, to: b, startTime: '2026-12-06T09:30:00Z', endTime: '2026-12-06T09:50:00Z',
  durationSeconds: 1200, walkSeconds: 0, transfers: 0, source: 'TEST FIXTURE', fetchedAt: new Date(now).toISOString(), realtime: false,
  legs: [{ id: 'leg', mode: 'RAIL', from: a, to: b, startTime: '2026-12-06T09:30:00Z', endTime: '2026-12-06T09:50:00Z', durationSeconds: 1200,
    distanceMeters: 5000, namespace: 'fgc', routeId: 'S1', tripId: 'T1', directionId: 0, serviceDate: '2026-12-06', stopIds: ['A', 'B'], realtime: false }],
};
const saved: SavedJourney = { id: 'saved', name: 'Test', from: a, to: b, itinerary: route, schedule: { days: [1,2,3,4,5], time: '10:30' },
  signature: [{ routeName: '', fromStop: 'fgc:A', toStop: 'fgc:B' }], alertsEnabled: true, savedAt: new Date(now).toISOString() };
const incident: Incident = { id: 'alert', provider: 'FGC', namespace: 'fgc', title: 'TEST', description: 'SYNTHETIC', effect: 'NO_SERVICE', severity: 'high', selectors: [{ routeId: 'S1', stopId: 'B', directionId: 0 }], activePeriods: [{ start: '2026-12-06T09:00:00Z', end: '2026-12-06T11:00:00Z' }], sourceUrl: 'https://example.invalid', updatedAt: new Date(now).toISOString(), receivedAt: new Date(now).toISOString(), reliability: 'verified' };
const feed: IncidentFeed = { provider: 'FGC', state: 'fresh', sourceUrl: incident.sourceUrl, fetchedAt: incident.receivedAt, updatedAt: incident.updatedAt, incidents: [incident] };

test('real route and notification preferences persist separately from demo', () => {
  const map = new Map<string, string>([['a-temps-user-routes-v3', 'demo-unmodified']]);
  const storage = { getItem: (key: string) => map.get(key) ?? null, setItem: (key: string, value: string) => { map.set(key, value); } };
  assert.equal(writeRealRoutes(storage, [saved]), '');
  assert.deepEqual(readRealRoutes(storage).routes, [saved]);
  assert.equal(map.get('a-temps-user-routes-v3'), 'demo-unmodified');
  assert.deepEqual(readRealRoutes({ getItem: () => 'invalid json' }).routes, []);
  assert.ok(writeRealRoutes({ setItem: () => { throw new Error('quota'); } }, [saved]));
});
test('route, stop, direction and time must match; same line on an unrelated segment is insufficient', () => {
  assert.equal(matchIncident(incident, route), 'confirmed');
  for (const selector of [{ routeId: 'S2', stopId: 'B' }, { routeId: 'S1', stopId: 'C' }, { routeId: 'S1', directionId: 1, stopId: 'B' }]) {
    assert.equal(matchIncident({ ...incident, selectors: [selector] }, route), null);
  }
  assert.equal(matchIncident({ ...incident, selectors: [{ routeId: 'S1' }] }, route), 'uncertain');
  assert.equal(matchIncident({ ...incident, namespace: 'amb' }, route), null);
  assert.equal(matchIncident({ ...incident, activePeriods: [{ end: '2026-12-06T08:00:00Z' }] }, route), null);
});
test('trip service dates and unknown descriptive effects cannot produce false disruptions', () => {
  assert.equal(matchIncident({ ...incident, selectors: [{ tripId: 'T1', startDate: '20261205' }] }, route), null);
  assert.equal(matchIncident({ ...incident, selectors: [{ tripId: 'T1', startDate: '20261206' }] }, route), 'confirmed');
  assert.equal(matchIncident({ ...incident, effect: 'UNKNOWN_EFFECT' }, route), 'uncertain');
  const missingDirection = structuredClone(route); delete missingDirection.legs[0].directionId;
  assert.equal(matchIncident(incident, missingDirection), 'uncertain');
});
test('stale, unavailable and missing timestamps cannot create confirmed impacts', () => {
  assert.equal(findImpacts([saved], [feed], now)[0].confidence, 'confirmed');
  for (const state of ['stale', 'unavailable', 'unknown'] as const) assert.equal(findImpacts([saved], [{ ...feed, state }], now)[0].confidence, 'uncertain');
  assert.equal(findImpacts([saved], [{ ...feed, updatedAt: null }], now)[0].confidence, 'uncertain');
  assert.equal(findImpacts([saved], [feed], Date.parse('2026-12-07T09:00:00Z')).length, 0);
});
test('alternative filtering removes affected and unidentifiable transit, never pads empty results', () => {
  const safe = structuredClone(route); safe.id = 'safe'; safe.legs[0].routeId = 'S2';
  const unknown = structuredClone(safe); delete unknown.legs[0].namespace;
  assert.deepEqual(filterAlternatives([route, safe, unknown], incident).map(item => item.id), ['safe']);
  assert.deepEqual(filterAlternatives([route], incident), []);
});
test('deduplication and consent prevent repeat notification decisions', () => {
  const impacts = findImpacts([saved], [feed, feed], now);
  assert.equal(impacts.length, 1);
  const sent = new Set<string>();
  assert.equal(notificationCandidates(impacts, [{ ...saved, alertsEnabled: false }], sent).length, 0);
  assert.equal(notificationCandidates(impacts, [saved], sent).length, 1);
  assert.equal(notificationCandidates(impacts, [saved], sent).length, 0);
});
test('input validation rejects malformed coordinates, dates, and saved routes', () => {
  assert.throws(() => place({ ...a, lat: NaN }));
  assert.throws(() => planRequest({ from: a, to: b, dateTime: 'no' }));
  assert.throws(() => journeys([{ id: 'x' }]));
  assert.deepEqual(journeys([saved]), [saved]);
});

test('impacts include traceable backend fields instead of invented stop or line coverage', () => {
  const [impact] = findImpacts([saved], [feed], now);
  assert.equal(impact.operador, 'FGC');
  assert.equal(impact.linia, 'S1');
  assert.deepEqual(impact.tramParades, ['B']);
  assert.equal(impact.criteri, impact.reason);
  assert.equal(impact.font, incident.sourceUrl);
  assert.equal(impact.actualitzat_a, incident.updatedAt);
  assert.deepEqual(impact.activePeriod, incident.activePeriods);
  assert.equal(impact.certesa, 'confirmed');
  const withoutKnownRoute = findImpacts([saved], [{ ...feed, incidents: [{ ...incident, selectors: [{ stopId: 'B' }] }] }], now)[0];
  assert.equal(withoutKnownRoute.linia, null);
});
