// Run locally with --local, or against HTTPS from an external network after deployment.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const base=process.argv[2]?.replace(/\/$/,'');
const local=process.argv.includes('--local');
assert(base && (base.startsWith('https://') || (local && /^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(base))), 'Use HTTPS URL; --local permits loopback for local regression');
async function request(path, options={}) {return fetch(base+path,{...options,signal:AbortSignal.timeout(60000)});}
const health=await request('/api/health'); assert.equal(health.status,200);
assert.equal((await health.json()).planner.state,'fresh','Planner must answer GraphQL, not merely HTTP');
if(!local){
 for(const path of ['/internal/fgc/trips.pb','/otp/gtfs/v1','/.env','/api/unknown']) assert.equal((await request(path)).status,404,`Private path exposed: ${path}`);
 assert.equal((await request('/api/health',{headers:{Origin:'https://untrusted.invalid'}})).status,403,'CORS must reject untrusted origin');
 const home=await request('/');assert.equal(home.status,200);assert.match(home.headers.get('content-type'),/text\/html/);
}
const cases=JSON.parse(await readFile(new URL('../docs/evidence/tram-requests.json',import.meta.url),'utf8'));
const dateArg=process.argv.find(a=>a.startsWith('--date='));
const dateTime=dateArg?.slice(7)||new Date(Date.now()+3600000).toISOString();
const c=cases[0];
const route=await request('/api/plan',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({from:c.from,to:c.to,dateTime})});
const result=await route.json();assert.equal(route.status,200,JSON.stringify(result));assert(result.itineraries?.length,'No itineraries: check service date and GTFS validity');
assert(result.itineraries.some(i=>i.legs.some(l=>l.mode!=='WALK')),'Expected a transport option, not only walking');
console.log(JSON.stringify({base,dateTime,mode:local?'local regression':'remote endpoint check (PC shutdown/device still needs manual verification)',planner:'fresh',options:result.itineraries.length,lines:result.itineraries.flatMap(i=>i.legs.filter(l=>l.mode!=='WALK').map(l=>l.routeName))}));
