// Real OTP integration checks. Endpoint coordinates originate in the authorized GTFS feeds.
import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const cases=JSON.parse(await readFile(new URL('../docs/evidence/tram-requests.json',import.meta.url),'utf8'));
const base=process.env.API_URL||'http://127.0.0.1:3001';const evidence=[];
for(const c of cases){
 const request={from:c.from,to:c.to,dateTime:process.env.TEST_DEPARTURE||'2026-12-08T10:00:00+01:00'};
 const response=await fetch(`${base}/api/plan`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(request),signal:AbortSignal.timeout(60000)});
 const result=await response.json();evidence.push({name:c.name,request,status:response.status,result});
 console.log(JSON.stringify({name:c.name,status:response.status,options:result.itineraries?.map(i=>({minutes:i.durationSeconds/60,walk:i.walkSeconds/60,transfers:i.transfers,lines:i.legs.filter(l=>l.mode!=='WALK').map(l=>`${l.operator} ${l.routeName}`)})),error:result.error}));
}
await writeFile('docs/evidence/tram-live-plans.json',JSON.stringify({observedAt:new Date().toISOString(),cases:evidence},null,2));
assert(evidence.every(e=>e.status===200&&e.result.itineraries.length),'All queries must return real itineraries');
const all=evidence.flatMap(e=>e.result.itineraries);
for(const feed of ['trambaix','trambesos'])assert(all.some(i=>i.legs.some(l=>l.routeId?.startsWith(feed+':'))),`No ${feed} itinerary`);
assert(all.some(i=>i.legs.some(l=>l.operator==='FGC')),'FGC regression');
assert(all.some(i=>i.legs.some(l=>l.operator==='TMB')),'TMB regression');
for(const i of all){let end=Date.parse(i.startTime),moving=0;
 for(const leg of i.legs){assert(Date.parse(leg.startTime)>=end-1000);end=Date.parse(leg.endTime);moving+=leg.durationSeconds;
  if(leg.mode==='TRAM'){assert(leg.geometry?.length>5,'Missing TRAM geometry');assert(leg.routeName&&leg.stopIds.length>=2,'Missing TRAM stop IDs');assert.equal(leg.realtime,false);assert.equal(leg.namespace,undefined);}
 }
 assert(moving<=i.durationSeconds+2);assert.equal(i.transfers,Math.max(0,i.legs.filter(l=>l.mode!=='WALK').length-1));
}
console.log('PASS real Trambaix/Trambesos + FGC/TMB; geometry/stop IDs; chronology, walking, waiting and transfers');
