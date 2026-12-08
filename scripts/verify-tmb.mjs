// Real online verification; coordinates come from the supplied official GTFS, not synthetic routes.
import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const base=process.env.API_URL||'http://127.0.0.1:3001';
const cases=JSON.parse(await readFile(new URL('../docs/evidence/tmb-requests.json',import.meta.url),'utf8'));
const stops=await (await fetch(`${base}/api/places?q=Sarri%C3%A0`)).json();
const sarria=stops.places.find(p=>p.id.startsWith('fgc:')&&p.name==='Sarrià');
if(sarria)cases.push({name:'Sarrià FGC → Sagrada Família',from:sarria,to:cases[0].to});
const evidence=[];
for(const c of cases){
 const request={from:c.from,to:c.to,dateTime:process.env.TEST_DEPARTURE||'2026-12-07T09:00:00+01:00'};
 const response=await fetch(`${base}/api/plan`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(request),signal:AbortSignal.timeout(60000)});
 const result=await response.json();
 evidence.push({name:c.name,request,status:response.status,result});
 console.log(JSON.stringify({name:c.name,status:response.status,options:result.itineraries?.map(i=>({minutes:i.durationSeconds/60,walk:i.walkSeconds/60,transfers:i.transfers,lines:i.legs.filter(l=>l.mode!=='WALK').map(l=>`${l.operator} ${l.mode} ${l.routeName}`)})),error:result.error}));
}
await writeFile('docs/evidence/tmb-live-plans.json',JSON.stringify({observedAt:new Date().toISOString(),cases:evidence},null,2));
assert(evidence.every(e=>e.status===200&&e.result.itineraries.length),'Every real request must return itineraries');
const all=evidence.flatMap(e=>e.result.itineraries);
assert(all.some(i=>i.legs.some(l=>l.operator==='TMB'&&l.mode==='SUBWAY')),'No real metro route');
assert(all.some(i=>i.legs.some(l=>l.operator==='TMB'&&l.mode==='BUS')),'No real bus route');
assert(all.some(i=>i.legs.some(l=>l.operator==='FGC')&&i.legs.some(l=>l.operator==='TMB')),'No mixed FGC/TMB route');
for(const i of all){
 let previous=Date.parse(i.startTime),moving=0;
 for(const leg of i.legs){assert(Date.parse(leg.startTime)>=previous-1000);assert(Date.parse(leg.endTime)>=Date.parse(leg.startTime));previous=Date.parse(leg.endTime);moving+=leg.durationSeconds;}
 assert(moving<=i.durationSeconds+2,'Leg time exceeds total');
 assert(Math.abs((Date.parse(i.endTime)-Date.parse(i.startTime))/1000-i.durationSeconds)<2);
 const boarding=i.legs.filter(l=>l.mode!=='WALK').length;
 assert.equal(i.transfers,Math.max(0,boarding-1));
}
console.log('PASS real metro, bus, mixed FGC/TMB, chronological connections, transfers and total/wait times');
