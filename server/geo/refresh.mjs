import { mkdir, writeFile } from 'node:fs/promises';

// Official AMB membership, not a circle/bounding box around Barcelona.
// Source: https://www.amb.cat/s/web/area-metropolitana/municipis-metropolitans.html
const inePrefixes = ['08015','08904','08252','08019','08020','08054','08056','08266','08068','08072','08073','08158','08169','08077','08089','08101','08905','08123','08125','08126','08157','08180','08194','08196','08200','08204','08205','08211','08217','08221','08263','08244','08245','08282','08289','08301'];
const endpoint = 'https://geoserveis.icgc.cat/vector01/rest/services/divisions_administratives_wfs/MapServer/3/query';
const url = new URL(endpoint);
url.search = new URLSearchParams({where: inePrefixes.map(code => `CODIMUNI LIKE '${code}%'`).join(' OR '), outFields:'CODIMUNI,NOMMUNI', outSR:'4326', f:'geojson',returnGeometry:'true'}).toString();
const response = await fetch(url, { signal: AbortSignal.timeout(60000) });
if (!response.ok) throw new Error(`ICGC HTTP ${response.status}`);
const data = await response.json();
if (data.features?.length !== 36 || new Set(data.features.map(f => f.properties.CODIMUNI)).size !== 36) throw new Error('Expected exactly 36 distinct AMB municipalities');
if (!data.features.every(f => ['Polygon','MultiPolygon'].includes(f.geometry?.type))) throw new Error('Invalid polygon response');
const dir = new URL('./data/', import.meta.url);
await mkdir(dir,{recursive:true});
await writeFile(new URL('amb-boundaries.geojson',dir),JSON.stringify(data));
await writeFile(new URL('provenance.json',dir),JSON.stringify({retrievedAt:new Date().toISOString(),source:url.href,documentation:'https://www.icgc.cat/en/Geoinformation-and-Maps/Online-services-Geoservices/WMS-and-WFS-Administrative-Boundaries/WMS-and-WFS-Administrative-divisions',publishedDataDate:'2026-01-20',scale:'1:50000',attribution:'Divisions administratives de Catalunya de l’Institut Cartogràfic i Geològic de Catalunya (ICGC), CC BY 4.0. Selecció dels 36 municipis de l’AMB.',license:'https://creativecommons.org/licenses/by/4.0/',municipalities:data.features.map(f=>f.properties)},null,2));
console.log(`Downloaded ${data.features.length} official municipal polygons (${JSON.stringify(data).length} bytes).`);
console.log(data.features.map(f=>`${f.properties.CODIMUNI} ${f.properties.NOMMUNI}`).join('\n'));
