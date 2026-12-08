// SYNTHETIC fixtures: selection/validation/persistence and comparison, not live routes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mapPoint } from '../src/real/mapPoint';
import { place } from '../server/validation';
import { assertInCoverage } from '../server/geo/coverage';
import { readRealRoutes, REAL_ROUTES_KEY } from '../src/real/storage';
import { routeLabels, queryTravelMinutes } from '../src/real/routeComparison';
import type { Itinerary } from '../shared/types';

test('map point has stable coordinates/identity without inventing an address; server validates it', async () => {
  const p = mapPoint(41.3874123, 2.1686123);
  assert.deepEqual(mapPoint(41.38741231, 2.16861231), p);
  assert.equal(p.lat, 41.387412); assert.equal(p.name, 'Punt seleccionat al mapa');
  assert.equal(place(p), p); await assertInCoverage(p);
  await assert.rejects(assertInCoverage(mapPoint(41.615, 2.667)), { code: 'OUTSIDE_AMB' });
  await assert.rejects(assertInCoverage(mapPoint(41.32, 2.25)), { code: 'OUTSIDE_AMB' });
  assert.throws(() => mapPoint(NaN, 2)); assert.throws(() => mapPoint(91, 2));
});
const origin=mapPoint(41.387412,2.168612), destination=mapPoint(41.403985,2.175106);
const trip: Itinerary={id:'fixture',from:origin,to:destination,startTime:'2026-12-07T08:02:00Z',endTime:'2026-12-07T08:20:00Z',durationSeconds:1080,walkSeconds:300,transfers:1,legs:[{id:'walk',mode:'WALK',from:origin,to:destination,startTime:'2026-12-07T08:02:00Z',endTime:'2026-12-07T08:20:00Z',durationSeconds:1080,distanceMeters:1000,stopIds:[],realtime:false}],source:'SYNTHETIC',fetchedAt:'2026-12-07T08:00:00Z',realtime:false};
test('exact selected map coordinates persist through existing saved route schema',()=>{
  const route={id:'map-route',name:'Fixture',from:origin,to:destination,itinerary:trip,schedule:{days:[1],time:'09:00'},signature:[],alertsEnabled:false,savedAt:'2026-12-07T08:00:00Z'};
  const saved=readRealRoutes({getItem:key=>key===REAL_ROUTES_KEY?JSON.stringify([route]):null}).routes[0];
  assert.deepEqual(saved.from,origin);assert.deepEqual(saved.to,destination);
});
test('comparisons distinguish earlier arrival from later shorter trips and include initial waiting',()=>{
  const later={...trip,id:'later',startTime:'2026-12-07T08:30:00Z',endTime:'2026-12-07T08:40:00Z',durationSeconds:600,walkSeconds:100,transfers:0};
  assert.deepEqual(routeLabels(trip,[trip,later]),['Arribada més aviat']);
  assert.deepEqual(routeLabels(later,[trip,later]),['Menys caminada','Menys transbordaments']);
  assert.deepEqual(routeLabels(trip,[trip,{...trip,id:'tie'}]),[]);
  assert.deepEqual(queryTravelMinutes(trip,'2026-12-07T08:00:00Z'),{total:20,initialWait:2});
  assert.deepEqual(queryTravelMinutes(later,'2026-12-07T08:00:00Z'),{total:40,initialWait:30});
});
