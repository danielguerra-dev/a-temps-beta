const { test } = require('node:test');
const assert = require('node:assert/strict');
const { journeys } = require('../.qa/test-build/data/mock.js');
const { affects, alternativesFor } = require('../.qa/test-build/lib/journeys.js');
const { chooseScenario, scenarioFor, routeStatuses, unrelatedScenario, DEMO_DELAY_MS } = require('../.qa/test-build/lib/simulation.js');
const route = id => journeys.find(item => item.id === id);
const event = incident => ({ id: 1, incident, detectedAt: 1000, source: 'automatic' });

test('automatic scenarios are repeatable, relevant and have usable alternatives for every public-transport route', () => {
  for (const journey of journeys) {
    const incident = scenarioFor(journey);
    if (journey.legs.every(leg => leg.lineId === null)) { assert.equal(incident, null); continue; }
    assert.ok(incident, journey.id);
    assert.deepEqual(scenarioFor(journey), incident);
    assert.ok(affects(journey, incident));
    assert.ok(alternativesFor(journey, incident).length > 0);
  }
  assert.equal(DEMO_DELAY_MS, 25000);
});
test('independent routes stay normal; shared line and section affect both routes', () => {
  const a = route('cast-diagonal-train'), b = route('sabadell-catalunya-fgc'), shared = route('sants-campus-train');
  const active = event(scenarioFor(a));
  assert.deepEqual(routeStatuses([a,b,shared], active).map(item => item.delay), [25,0,25]);
  assert.ok(routeStatuses([a,b,shared], null).every(item => !item.incident));
});
test('unrelated internal event never becomes a relevant status', () => {
  const routes = [route('sabadell-catalunya-fgc')];
  const unrelated = unrelatedScenario(routes);
  assert.ok(unrelated);
  assert.ok(routeStatuses(routes, event(unrelated)).every(item => !item.incident));
});
test('selection is preferred but a walking-only route cannot generate a transport incident', () => {
  const a = route('cast-diagonal-train'), b = route('sabadell-catalunya-fgc');
  assert.equal(chooseScenario([a,b], b.id).lineId, 's2');
  assert.equal(chooseScenario([], null), null);
  assert.equal(chooseScenario([route('sants-diagonal-walk')], null), null);
});
