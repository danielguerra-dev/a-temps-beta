import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {decodePolyline} from '../src/real/polyline';
import {normalizeGeocoder,rankPlaces,canonicalQuery,geocode} from '../server/geo/geocoder';
import {municipalityFor} from '../server/geo/coverage';
test('polyline uses official precision; missing/malformed geometry draws nothing',()=>{
 assert.deepEqual(decodePolyline('_p~iF~ps|U_ulLnnqC_mqNvxq`@'),[[38.5,-120.2],[40.7,-120.95],[43.252,-126.453]]);
 assert.deepEqual(decodePolyline(),[]);assert.deepEqual(decodePolyline('invalid'),[]);
});
test('synthetic geocoder fixtures: categories, outside rejection, known alias and near-only dedup',async()=>{
 const feature=(lat:number,lon:number,layer:string,id:number)=>({geometry:{type:'Point',coordinates:[lon,lat]},properties:{nom:'Barcelona',layer,addendum:{id_tipus:id}}});
 const places=await normalizeGeocoder({features:[feature(41.38,2.17,'topo1',1),feature(41.39,2.17,'address',0),feature(41.98,2.82,'topo1',1)]});
 assert.deepEqual(places.map(x=>x.kind),['Municipi','Adreça']);
 assert.equal(rankPlaces([...places,places[0]],'Barcelona').length,2);
 assert.equal(rankPlaces([...places,{...places[0],lat:41.4}],'Barcelona').length,3);
 assert.equal(canonicalQuery('San Feliu'),'Sant Feliu de Llobregat');
 await assert.rejects(geocode('fixture-network-failure',async()=>{throw new Error('offline');}));
});
test('all 36 municipalities have authentic ICGC points inside their official polygons',async()=>{
 const geo=JSON.parse(await readFile('server/geo/data/amb-boundaries.geojson','utf8'));
 const evidence=JSON.parse(await readFile('docs/evidence/geocoder-v3.json','utf8'));
 assert.equal(geo.features.length,36);
 for(const f of geo.features){const item=evidence.results.find((x:any)=>x.query===f.properties.NOMMUNI);assert.ok(item?.passed,f.properties.NOMMUNI);assert.equal(await municipalityFor(item.place),f.properties.NOMMUNI);}
});
