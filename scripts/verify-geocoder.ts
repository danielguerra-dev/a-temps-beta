import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {geocode,rankPlaces,fold} from '../server/geo/geocoder';
const boundaries=JSON.parse(await readFile('server/geo/data/amb-boundaries.geojson','utf8'));
const results=[];
for(const feature of boundaries.features){
 const name=feature.properties.NOMMUNI;
 const places=rankPlaces(await geocode(name),name);
 const exact=places.find(p=>p.kind==='Municipi'&&fold(p.municipality??'')===fold(name));
 results.push({query:name,passed:!!exact,place:exact??null});
}
const extra=[];
for(const q of ['San Feliu','Carrer de Mallorca 401, Barcelona','Catalunya','Girona','zzzxxyy999zzz'])extra.push({query:q,places:rankPlaces(await geocode(q),q)});
await mkdir('docs/evidence',{recursive:true});
await writeFile('docs/evidence/geocoder-v3.json',JSON.stringify({observedAt:new Date().toISOString(),results,extra},null,2));
console.log(JSON.stringify({passed:results.filter(x=>x.passed).length,total:results.length,failed:results.filter(x=>!x.passed),extra:extra.map(x=>({query:x.query,count:x.places.length}))}));
if(results.some(x=>!x.passed))process.exitCode=1;
