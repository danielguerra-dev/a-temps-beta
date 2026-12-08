const { test } = require('node:test');
const assert = require('node:assert/strict');
const { journeys, incidents, stopsById, linesById } = require('../.qa/test-build/data/mock.js');
const { transportModes } = require('../.qa/test-build/data/models.js');
const { getLegAccess } = require('../.qa/test-build/data/access.js');
const { affects, alternativesFor, duration, arrivalFor, formatTime, transfers } = require('../.qa/test-build/lib/journeys.js');
const { loadUserRoutes, persistUserRoutes, storageKey } = require('../.qa/test-build/lib/storage.js');
const route = id => journeys.find(item => item.id === id);
const incident = id => incidents.find(item => item.id === id);
function memory(initial = {}) {
  const values = new Map(Object.entries(initial));
  return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
}

test('catalogue: stable unique IDs, connected legs, supported stops, modes and complete access data', () => {
  assert.equal(new Set(journeys.map(j => j.id)).size, journeys.length);
  assert.ok(new Set(journeys.map(j => `${j.originId}:${j.destinationId}`)).size >= 3);
  for (const j of journeys) {
    assert.equal(j.legs[0].fromId, j.originId);
    assert.equal(j.legs.at(-1).toId, j.destinationId);
    j.legs.forEach((leg, index) => {
      if (index) assert.equal(j.legs[index - 1].toId, leg.fromId);
      assert.ok(leg.minutes > 0 && leg.wait >= 0 && leg.transfer >= 0);
      if (leg.lineId) {
        assert.ok(transportModes[linesById[leg.lineId].modeId]);
        assert.ok(stopsById[leg.fromId].lineIds.includes(leg.lineId));
        assert.ok(stopsById[leg.toId].lineIds.includes(leg.lineId));
      }
      const access = getLegAccess(j, index);
      for (const key of ['station', 'address', 'entrance', 'reference', 'start', 'destination']) assert.ok(access[key]);
      assert.ok(access.walkingMinutes > 0 && access.walkingMeters > 0);
      if (access.includedIn === 'walk') assert.equal(access.walkingMinutes, j.legs[index - 1].minutes);
      if (access.includedIn === 'transfer') assert.equal(access.walkingMinutes, leg.transfer);
    });
  }
  for (const stop of Object.values(stopsById)) {
    assert.ok(Math.abs(stop.coordinates.lat) <= 90 && Math.abs(stop.coordinates.lon) <= 180);
    assert.ok(stop.lineIds.every(id => linesById[id]));
  }
});

test('all relevant incidents offer 2–3 unaffected alternatives with the same endpoints and departure', () => {
  for (const j of journeys) for (const i of incidents) {
    if (!affects(j, i)) continue;
    const choices = alternativesFor(j, i);
    assert.ok(choices.length >= 2 && choices.length <= 3, `${j.id} / ${i.id}`);
    choices.forEach((choice, index) => {
      assert.equal(choice.originId, j.originId); assert.equal(choice.destinationId, j.destinationId);
      assert.equal(choice.departureMinutes, j.departureMinutes); assert.notEqual(choice.id, j.id);
      assert.equal(affects(choice, i), false);
      if (index) assert.ok(duration(choice) >= duration(choices[index - 1]));
    });
  }
});

test('incidents match IDs and sections, not names or a default corridor', () => {
  assert.ok(affects(route('cast-diagonal-train'), incident('signal')));
  assert.ok(affects(route('sabadell-catalunya-fgc'), incident('s2-delay')));
  assert.ok(affects(route('badalona-zona-metro'), incident('l2-delay')));
  assert.equal(affects(route('sabadell-catalunya-fgc'), incident('signal')), false);
  assert.equal(affects(route('sants-diagonal-l3'), incident('l3')), false);
  assert.ok(affects({ ...route('sabadell-catalunya-fgc'), origin: 'Renamed place' }, incident('s2-delay')));
});

test('access, waits and transfers counted once; time belongs to each route', () => {
  assert.equal(duration(route('sants-campus-bus')), 50);
  assert.equal(duration(route('sants-campus-metro')), 69);
  assert.equal(transfers(route('sants-campus-metro')), 2);
  assert.equal(duration(route('sabadell-catalunya-fgc')), 57);
  assert.equal(arrivalFor(route('sabadell-catalunya-fgc')), '08:27');
  assert.equal(arrivalFor(route('sabadell-catalunya-fgc'), 18), '08:45');
  assert.equal(formatTime(1455), '00:15 (+1 d)');
});

test('first use is empty; old route migrates; saved empty list never resurrects it', () => {
  assert.deepEqual(loadUserRoutes(memory()).state.routes, []);
  const store = memory({ 'a-temps-route-v2': 'sants-campus-train' });
  const migrated = loadUserRoutes(store).state;
  assert.equal(migrated.routes[0].journeyId, 'sants-campus-train');
  assert.ok(persistUserRoutes({ version: 3, routes: [], activeId: null }, store));
  assert.equal(loadUserRoutes(store).state.routes.length, 0);
});

test('multiple routes and active selection survive persistence; invalid data is handled safely', () => {
  const state = { version: 3, routes: [{ id: 'one', journeyId: 'sabadell-catalunya-fgc' }, { id: 'two', journeyId: 'badalona-zona-metro' }], activeId: 'two' };
  const store = memory(); assert.ok(persistUserRoutes(state, store));
  assert.deepEqual(loadUserRoutes(store).state, state);
  store.setItem(storageKey, JSON.stringify({ ...state, routes: [...state.routes, { id: 'bad', journeyId: 'missing' }, state.routes[0]], activeId: 'missing' }));
  const repaired = loadUserRoutes(store); assert.equal(repaired.state.routes.length, 2); assert.equal(repaired.state.activeId, 'one');
  store.setItem(storageKey, '{broken'); assert.equal(loadUserRoutes(store).state.routes.length, 0);
  assert.ok(loadUserRoutes(store).notice);
  assert.equal(persistUserRoutes(state, { setItem() { throw new Error('blocked'); } }), false);
});
