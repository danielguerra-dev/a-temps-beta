import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizePlan, planJourney, planVariables, PLAN_QUERY, type OtpResponse } from '../server/planner/otp.ts';
import { assertInCoverage, municipalityFor, pointInPolygon } from '../server/geo/coverage.ts';
import { fetchStops } from '../server/geo/search.ts';
import type { PlanRequest } from '../shared/types.ts';

const request: PlanRequest = {
  from:{id:'fgc:PC',name:'Barcelona - Plaça Catalunya',lat:41.38563194,lon:2.168720219},
  to:{id:'fgc:PR',name:'Provença',lat:41.39281434,lon:2.158030869},dateTime:'2026-12-06T09:00:00+01:00',
};
// SYNTHETIC TEST FIXTURE ONLY. These times are never presented as live itineraries.
function fixture(): OtpResponse {
  return {data:{planConnection:{routingErrors:[],edges:[{node:{start:'2026-12-06T09:00:00+01:00',end:'2026-12-06T09:04:00+01:00',duration:240,walkTime:0,numberOfTransfers:0,legs:[{
    mode:'RAIL',duration:240,distance:1000,start:{scheduledTime:'2026-12-06T09:00:00+01:00'},end:{scheduledTime:'2026-12-06T09:04:00+01:00'},
    from:{name:request.from.name,lat:request.from.lat,lon:request.from.lon,stop:{gtfsId:'fgc:PC',platformCode:'1'}},
    to:{name:request.to.name,lat:request.to.lat,lon:request.to.lon,stop:{gtfsId:'fgc:PR'}},
    agency:{gtfsId:'fgc:FGC',name:'FGC'},route:{gtfsId:'fgc:route-test',shortName:'TEST'},trip:{gtfsId:'fgc:trip-test',directionId:'1'},serviceDate:'20261206',
    stopCalls:[{stopLocation:{gtfsId:'fgc:PC'}},{stopLocation:{gtfsId:'fgc:PR'}}],tripOnServiceDate:{realTimeTripState:{updated:false,canceled:false}},
  }]}}]}}};
}

test('geographic coverage: official polygons allow Barcelona, Sant Cugat; reject Sabadell, Terrassa and sea', async()=>{
  assert.equal(await municipalityFor(request.from),'Barcelona');
  assert.equal(await municipalityFor({lat:41.4723,lon:2.0822}),'Sant Cugat del Vallès');
  for (const point of [{lat:41.5486,lon:2.1074},{lat:41.563,lon:2.009},{lat:41.32,lon:2.25},{lat:NaN,lon:2}]) assert.equal(await municipalityFor(point),null);
  await assert.rejects(assertInCoverage({...request.from,lat:41.5486,lon:2.1074}),{code:'OUTSIDE_AMB'});
});

test('polygon holes and exact boundary points',()=>{
  const polygon: [number,number][][]=[[[0,0],[4,0],[4,4],[0,4],[0,0]],[[1,1],[2,1],[2,2],[1,2],[1,1]]];
  assert.equal(pointInPolygon([3,3],polygon),true);
  assert.equal(pointInPolygon([1.5,1.5],polygon),false);
  assert.equal(pointInPolygon([0,2],polygon),true);
});

test('normalization preserves scheduled status, raw GTFS identity and service date',()=>{
  const result=normalizePlan(fixture(),request,'2026-12-06T08:00:00Z');
  assert.equal(result.itineraries[0].realtime,false);
  assert.equal(result.itineraries[0].legs[0].namespace,'fgc');
  assert.equal(result.itineraries[0].legs[0].tripId,'trip-test');
  assert.equal(result.itineraries[0].legs[0].directionId,1);
  assert.equal(result.itineraries[0].legs[0].serviceDate,'20261206');
  assert.deepEqual(result.itineraries[0].legs[0].stopIds,['PC','PR']);
});

test('only estimates supplied by OTP mark a leg as realtime; canceled itineraries are removed',()=>{
  const body=fixture();
  const leg=body.data!.planConnection!.edges![0].node.legs[0];
  leg.start.estimated={time:'2026-12-06T09:01:00+01:00'};
  assert.equal(normalizePlan(body,request,'2026-12-06T08:00:00Z').itineraries[0].realtime,true);
  leg.tripOnServiceDate!.realTimeTripState!.canceled=true;
  assert.equal(normalizePlan(body,request,'2026-12-06T08:00:00Z').itineraries.length,0);
});

test('unmapped namespaces do not become FGC through route names',()=>{
  const body=fixture(); body.data!.planConnection!.edges![0].node.legs[0].route!.gtfsId='unknown:route-test';
  const leg=normalizePlan(body,request,'2026-12-06T08:00:00Z').itineraries[0].legs[0];
  assert.equal(leg.namespace,undefined);
  assert.equal(leg.tripId,'fgc:trip-test');
});

test('empty route result stays empty; invalid response is not a fabricated itinerary',()=>{
  assert.deepEqual(normalizePlan({data:{planConnection:{edges:[],routingErrors:[]}}},request,'2026-12-06T08:00:00Z').itineraries,[]);
  assert.throws(()=>normalizePlan({errors:[{message:'no such field'}]},request,'2026-12-06T08:00:00Z'),{code:'INVALID_OTP_RESPONSE'});
});

test('modern query excludes whole affected routes but does not expand precise stop/trip incidents to a full line',()=>{
  const variables=planVariables({...request,avoid:[{routeId:'R1'},{routeId:'R2',stopId:'S2'},{routeId:'R3',tripId:'T3'}]});
  assert.deepEqual(variables.preferences.transit.filters,[{exclude:[{routes:['fgc:R1']}]}]);
  assert.match(PLAN_QUERY,/planConnection/); assert.doesNotMatch(PLAN_QUERY,/\bplan\(/);
});

test('unconfigured or disconnected planner reports unavailable without returning fixtures',async()=>{
  const old=process.env.OTP_URL;
  try {
    delete process.env.OTP_URL;
    await assert.rejects(planJourney(request),{code:'PLANNER_UNCONFIGURED'});
    process.env.OTP_URL='http://127.0.0.1:8080/otp/gtfs/v1';
    const fetcher=(async()=>{throw new TypeError('network failed');}) as typeof fetch;
    await assert.rejects(planJourney(request,fetcher),{code:'PLANNER_UNAVAILABLE'});
  } finally { if(old===undefined)delete process.env.OTP_URL;else process.env.OTP_URL=old; }
});

test('place catalogue rejects foreign stops and fails closed on upstream outage',async()=>{
  const fetcher=(async()=>new Response(JSON.stringify({total_count:2,results:[{stop_id:'PC',stop_name:request.from.name,stop_coordinates:{lat:request.from.lat,lon:request.from.lon}},{stop_id:'SA',stop_name:'Sabadell',stop_coordinates:{lat:41.5486,lon:2.1074}}]}),{status:200})) as typeof fetch;
  const result=await fetchStops(fetcher);
  assert.equal(result.length,1); assert.equal(result[0].municipality,'Barcelona');
  await assert.rejects(fetchStops((async()=>new Response('',{status:503})) as typeof fetch));
});

test('health checks the actual route planner rather than declaring configured endpoints healthy', async () => {
  const { probePlannerStatus } = await import('../server/planner/otp.ts');
  const prior = process.env.OTP_URL;
  try {
    process.env.OTP_URL = 'http://127.0.0.1:8080/otp/gtfs/v1';
    const good = (async () => new Response(JSON.stringify({ data: { __typename: 'Query' } }), { status: 200 })) as typeof fetch;
    assert.equal((await probePlannerStatus(good)).state, 'fresh');
    const broken = (async () => new Response(JSON.stringify({ errors: [{ message: 'offline' }] }), { status: 503 })) as typeof fetch;
    assert.equal((await probePlannerStatus(broken)).state, 'unavailable');
  } finally { if (prior === undefined) delete process.env.OTP_URL; else process.env.OTP_URL = prior; }
});

test('TMB static metro and bus retain operator and IDs without claiming realtime or alert coverage',()=>{
  for(const mode of ['SUBWAY','BUS']) {
    const body=fixture();
    const input=body.data!.planConnection!.edges![0].node.legs[0];
    input.mode=mode; input.agency={gtfsId:'tmb:TMB',name:'TMB'};
    input.route={gtfsId:'tmb:1',shortName:'TEST'}; input.trip={gtfsId:'tmb:trip-test'};
    const leg=normalizePlan(body,request,'2026-12-06T08:00:00Z').itineraries[0].legs[0];
    assert.equal(leg.mode,mode);assert.equal(leg.operator,'TMB');assert.equal(leg.routeId,'tmb:1');
    assert.equal(leg.namespace,undefined);assert.equal(leg.realtime,false);
  }
});

test('TRAM static feed IDs remain isolated from alerts and carry original-source attribution',()=>{
  for(const feed of ['trambaix','trambesos']){
    const body=fixture();const input=body.data!.planConnection!.edges![0].node.legs[0];
    input.mode='TRAM';input.route={gtfsId:feed+':1',shortName:'T1'};input.agency={gtfsId:feed+':1',name:feed};input.trip={gtfsId:feed+':trip'};
    const result=normalizePlan(body,request,'2026-12-07T08:00:00Z');const leg=result.itineraries[0].legs[0];
    assert.equal(leg.namespace,undefined);assert.equal(leg.routeId,feed+':1');assert.equal(leg.realtime,false);
    assert.match(result.source,/Powered by TRAM Barcelona/);assert.match(result.itineraries[0].source,/03\/12\/2026/);
  }
  assert.doesNotMatch(normalizePlan(fixture(),request,'2026-12-07T08:00:00Z').source,/TRAM Barcelona/);
});

test('AMB static bus feed does not silently activate unverified realtime-alert matching',()=>{
  const body=fixture();const input=body.data!.planConnection!.edges![0].node.legs[0];
  input.mode='BUS';input.route={gtfsId:'ambbus:L96',shortName:'L96'};input.agency={gtfsId:'ambbus:56',name:'Avanza'};input.trip={gtfsId:'ambbus:trip'};
  const result=normalizePlan(body,request,'2026-12-07T08:00:00Z','fgc','amb');const leg=result.itineraries[0].legs[0];
  assert.equal(leg.namespace,undefined);assert.equal(leg.routeId,'ambbus:L96');assert.equal(leg.operator,'Avanza');assert.equal(leg.realtime,false);
  assert.match(result.source,/AMB Informació/);assert.match(result.itineraries[0].source,/02\/12\/2026/);
});


test('Rodalies trains and replacement buses retain GTFS mode and attribution without claiming live alerts',()=>{
  for(const mode of ['RAIL','BUS']) {
    const body=fixture();const input=body.data!.planConnection!.edges![0].node.legs[0];
    input.mode=mode;input.route={gtfsId:'rodalies:51TEST',shortName:'R4'};
    input.agency={gtfsId:'rodalies:1071VC',name:'Renfe Cercanias'};input.trip={gtfsId:'rodalies:test'};
    const result=normalizePlan(body,request,'2026-12-08T08:00:00Z','fgc','amb');const leg=result.itineraries[0].legs[0];
    assert.equal(leg.mode,mode);assert.equal(leg.namespace,undefined);assert.equal(leg.realtime,false);
    assert.equal(leg.operator,'Renfe Cercanias');assert.match(result.source,/Renfe.*CC BY 4.0/);
    assert.match(result.itineraries[0].source,/08\/12\/2026/);
  }
});
