// SYNTHETIC FIXTURES ONLY — validates scheduling, migration, matching and alert decisions.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Impact, Incident, IncidentFeed, Itinerary, SavedJourney } from '../shared/types';
import { readRealRoutes, readItineraryCache, writeItineraryCache, itineraryCacheKey, REAL_ROUTES_KEY } from '../src/real/storage';
import { usableCachedItinerary, nextOccurrence, sameSignature, selectExactItinerary, signatureOf, overlapsJourney } from '../src/real/recurrence';
import { alertKey, consumeMatchingAlert } from '../src/real/alerts';
import { coverageBadge } from '../src/real/coverage';

const from = { id: 'fgc:PC', name: 'Catalunya', lat: 41.38, lon: 2.16 };
const to = { id: 'fgc:SA', name: 'Sarrià', lat: 41.39, lon: 2.13 };
const first: Itinerary = {
  id: 'dated', from, to, startTime: '2026-12-07T08:00:00Z', endTime: '2026-12-07T08:20:00Z',
  durationSeconds: 1200, walkSeconds: 0, transfers: 0, realtime: false, fetchedAt: '2026-12-07T07:30:00Z', source: 'FIXTURE',
  legs: [{ id: 'leg', mode: 'RAIL', routeName: 'L6', from, to, startTime: '2026-12-07T08:00:00Z', endTime: '2026-12-07T08:20:00Z',
    durationSeconds: 1200, distanceMeters: 3000, stopIds: ['PC', 'SA'], realtime: false }],
};
const route: SavedJourney = { id: 'j1', name: 'Catalunya a Sarrià', from, to, itinerary: first,
  schedule: { days: [1, 2, 3, 4, 5], time: '09:00' }, signature: signatureOf(first), alertsEnabled: true,
  savedAt: '2026-12-07T07:35:00Z' };
const incident: Incident = { id: 'alert', provider: 'FGC', namespace: 'fgc', title: 'Test', description: 'fixture',
  effect: 'NO_SERVICE', severity: 'high', selectors: [], activePeriods: [{ start: '2026-12-07T08:00:00Z', end: '2026-12-07T09:00:00Z' }],
  sourceUrl: 'https://example.invalid', updatedAt: '2026-12-07T07:25:00Z', receivedAt: '2026-12-07T07:30:00Z', reliability: 'verified' };
const impact: Impact = { journeyId: 'j1', occurrence: '2026-12-07', incident, confidence: 'confirmed', reason: 'fixture',
  operador: 'FGC', linia: null, tramParades: null, activePeriod: incident.activePeriods,
  criteri: 'fixture', font: incident.sourceUrl, actualitzat_a: incident.updatedAt, certesa: 'confirmed' };
const feed: IncidentFeed = { provider: 'FGC', state: 'fresh', sourceUrl: incident.sourceUrl,
  fetchedAt: incident.receivedAt, updatedAt: incident.updatedAt, incidents: [incident] };

test('migrates a legacy route to weekdays, Barcelona time and exact non-walking signature', () => {
  const legacy: Record<string, unknown> = { ...route }; delete legacy.schedule; delete legacy.signature;
  const store = { getItem: (key: string) => key === REAL_ROUTES_KEY ? JSON.stringify([legacy]) : null };
  const saved = readRealRoutes(store).routes[0];
  assert.deepEqual(saved.schedule, { days: [1, 2, 3, 4, 5], time: '09:00' });
  assert.deepEqual(saved.signature, [{ routeName: 'L6', fromStop: 'fgc:PC', toStop: 'fgc:SA' }]);
});
test('next occurrence handles within three hours, ongoing, completed and non-service days', () => {
  const upcoming = nextOccurrence(route, new Date('2026-12-07T07:30:00Z'))!;
  assert.equal(upcoming.key, '2026-12-07'); assert.equal(upcoming.start, '2026-12-07T08:00:00.000Z');
  assert.equal(upcoming.withinWindow, true); assert.equal(upcoming.active, false);
  assert.equal(nextOccurrence(route, new Date('2026-12-07T08:10:00Z'))?.active, true);
  assert.equal(nextOccurrence(route, new Date('2026-12-07T08:21:00Z'))?.key, '2026-12-08');
  assert.equal(nextOccurrence(route, new Date('2026-12-06T09:00:00Z'))?.key, '2026-12-07');
  assert.equal(nextOccurrence(route, new Date('2026-12-07T03:00:00Z'))?.withinWindow, false);
});
test('exact signature rejects changed stops, reordering and changed route names', () => {
  const changed: Itinerary = structuredClone(first); changed.id = 'changed'; changed.legs[0].to = { ...to, id: 'fgc:DIFFERENT' };
  const wrongName: Itinerary = structuredClone(first); wrongName.id = 'name'; wrongName.legs[0].routeName = 'S1';
  assert.equal(selectExactItinerary([changed, wrongName], route.signature, route.itinerary.startTime), null);
  assert.equal(selectExactItinerary([changed, first], route.signature, route.itinerary.startTime)?.id, 'dated');
  assert.equal(sameSignature(signatureOf(first), signatureOf(changed)), false);
});
test('route/date cache is independent from historic route identity', () => {
  const store = new Map<string, string>();
  const storage = { getItem: (key: string) => store.get(key) ?? null, setItem: (key: string, value: string) => { store.set(key, value); } };
  assert.equal(writeItineraryCache(storage, { [itineraryCacheKey(route.id, '2026-12-07')]: first }), '');
  assert.equal(readItineraryCache(storage)[itineraryCacheKey(route.id, '2026-12-07')].id, first.id);
  assert.equal(readItineraryCache(storage)[itineraryCacheKey(route.id, '2026-12-08')], undefined);
});
test('alerts are versioned by occurrence and source; consuming one never clears another', () => {
  assert.notEqual(alertKey(impact), alertKey({ ...impact, occurrence: '2026-12-08' }));
  assert.equal(alertKey(impact), alertKey({ ...impact, incident: { ...incident, updatedAt: '2026-12-07T07:26:00Z' } }));
  assert.notEqual(alertKey(impact), alertKey({ ...impact, incident: { ...incident, description: 'fixture changed' } }));
  const otherProvider: Impact = { ...impact, incident: { ...incident, provider: 'AMB' } };
  const otherRoute: Impact = { ...impact, journeyId: 'j2' };
  assert.deepEqual(consumeMatchingAlert([impact, otherProvider, otherRoute], incident, 'j1'), [otherProvider, otherRoute]);
});
test('incidents with non-overlapping active periods cannot notify on an unrelated journey', () => {
  assert.equal(overlapsJourney(incident, first), true);
  assert.equal(overlapsJourney({ ...incident, activePeriods: [{ end: '2026-12-07T07:59:59Z' }] }, first), false);
});
test('green badge requires actual fresh feed and fresh planner', () => {
  const basic = { offline: false, healthError: '', feedError: '', planner: { state: 'fresh' as const, message: 'ok' }, feeds: [feed] };
  assert.equal(coverageBadge(basic).healthy, true);
  assert.equal(coverageBadge({ ...basic, feeds: [] }).healthy, false);
  assert.equal(coverageBadge({ ...basic, feeds: [{ ...feed, state: 'unknown' }] }).healthy, false);
  assert.equal(coverageBadge({ ...basic, planner: { state: 'unavailable', message: 'offline' } }).healthy, false);
  assert.equal(coverageBadge({ ...basic, feedError: 'error' }).healthy, false);
});

test('cached itinerary rejects expired data and changed departure schedule', () => {
  const now=new Date('2026-12-07T07:59:30Z');
  const cached={...first,fetchedAt:now.toISOString()};
  const occurrence=nextOccurrence(route,now)!;
  assert.equal(usableCachedItinerary(cached,route,occurrence,now),true);
  assert.equal(usableCachedItinerary(first,route,occurrence,now),false);
  assert.equal(usableCachedItinerary(cached,route,{...occurrence,start:'2026-12-07T09:00:00Z'},now),false);
});