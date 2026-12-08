// Integration against the real local OTP. No operator filters or invented schedules.
import {readFile,writeFile} from 'node:fs/promises';import assert from 'node:assert/strict';
const base=process.env.API_URL||'http://127.0.0.1:3001';
let ready=false;
for(let attempt=0;attempt<20;attempt++){
 try { const r=await fetch(base+'/api/health',{signal:AbortSignal.timeout(6000)});ready=r.ok&&(await r.json()).planner?.state==='fresh'; } catch {}
 if(ready)break;await new Promise(r=>setTimeout(r,3000));
}
assert(ready,'OTP not ready; check startup logs');
const meta=JSON.parse(await readFile('docs/evidence/rodalies-feed.json','utf8'));
const station=id=>{const s=meta.stations.find(s=>s.stop_id===id);assert(s);return {id:'rodalies:'+id,name:s.stop_name,lat:Number(s.stop_lat),lon:Number(s.stop_lon)}};
const cases=['72301','71705','79404'].map(id=>({from:station(id),to:station('71801')}));
cases.push({from:station('71705'),to:{id:'sagrada-familia',name:'Sagrada Família',lat:41.4036,lon:2.1744}});
const evidence=[];
for(const c of cases){const request={...c,dateTime:process.env.TEST_DEPARTURE||'2026-12-09T10:00:00+01:00'};
 const response=await fetch(base+'/api/plan',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(request),signal:AbortSignal.timeout(60000)});
 const result=await response.json();evidence.push({request,status:response.status,result});
 console.log(JSON.stringify({from:c.from.name,to:c.to.name,status:response.status,options:result.itineraries?.map(i=>({minutes:i.durationSeconds/60,transfers:i.transfers,lines:i.legs.filter(l=>l.mode!=='WALK').map(l=>l.routeName)})),error:result.error}));
}
await writeFile('docs/evidence/rodalies-live-plans.json',JSON.stringify({observedAt:new Date().toISOString(),cases:evidence},null,2));
for(const e of evidence){assert.equal(e.status,200);assert(e.result.itineraries.some(i=>i.legs.some(l=>l.routeId?.startsWith('rodalies:'))),'No Rodalies alternative');
 for(const i of e.result.itineraries){let end=Date.parse(i.startTime);for(const l of i.legs){assert(Date.parse(l.startTime)>=end-1000);end=Date.parse(l.endTime);if(l.routeId?.startsWith('rodalies:')){assert(l.geometry?.length>5);assert(l.stopIds.length>=2);assert.equal(l.realtime,false);assert.equal(l.namespace,undefined);}}assert.equal(i.transfers,Math.max(0,i.legs.filter(l=>l.mode!=='WALK').length-1));}
}
assert(evidence[3].result.itineraries.some(i=>i.legs.some(l=>l.routeId?.startsWith('rodalies:'))&&i.legs.some(l=>l.operator==='TMB')),'Expected train + metro transfer');
console.log('PASS real Rodalies in three corridors and train/metro transfer; IDs, geometry, chronology, no false realtime');
