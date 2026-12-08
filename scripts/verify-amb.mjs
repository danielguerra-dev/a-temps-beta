// Real AMB queries, no operator/mode restrictions imposed on OTP.
import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const cases=JSON.parse(await readFile(new URL('../docs/evidence/amb-requests.json',import.meta.url),'utf8'));
const evidence=[];
for(const c of cases){const request={from:c.from,to:c.to,dateTime:process.env.TEST_DEPARTURE||'2026-12-08T10:00:00+01:00'};
 const response=await fetch(`${process.env.API_URL||'http://127.0.0.1:3001'}/api/plan`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(request),signal:AbortSignal.timeout(60000)});
 const result=await response.json();evidence.push({name:c.name,request,status:response.status,result});
 console.log(JSON.stringify({name:c.name,status:response.status,options:result.itineraries?.map(i=>({minutes:i.durationSeconds/60,walk:i.walkSeconds/60,transfers:i.transfers,lines:i.legs.filter(l=>l.mode!=='WALK').map(l=>`${l.operator} ${l.routeName}`)})),error:result.error}));
}
await writeFile('docs/evidence/amb-live-plans.json',JSON.stringify({observedAt:new Date().toISOString(),cases:evidence},null,2));
assert(evidence.every(e=>e.status===200&&e.result.itineraries.length),'Missing real itinerary');
const all=evidence.flatMap(e=>e.result.itineraries);
assert(all.some(i=>i.legs.some(l=>l.routeId?.startsWith('ambbus:'))),'No AMB bus in result');
for(const i of all){let end=Date.parse(i.startTime),moving=0;
 for(const leg of i.legs){assert(Date.parse(leg.startTime)>=end-1000);end=Date.parse(leg.endTime);moving+=leg.durationSeconds;
  if(leg.routeId?.startsWith('ambbus:')){assert.equal(leg.mode,'BUS');assert.equal(leg.namespace,undefined);assert.equal(leg.realtime,false);assert(leg.geometry?.length>5);assert(leg.stopIds.length>=2);}
 }
 assert(moving<=i.durationSeconds+2);assert.equal(i.transfers,Math.max(0,i.legs.filter(l=>l.mode!=='WALK').length-1));
}
console.log('PASS real AMB bus, geometry, stop IDs, timing and transfers; no unverified realtime matching');
