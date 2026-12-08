import { createWriteStream } from 'node:fs';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
let url = 'https://download.geofabrik.de/europe/spain/cataluna-latest.osm.pbf';
for (let count = 0; count < 8; count++) {
  const response = await fetch(url, {redirect:'manual'});
  if ([301,302,303,307,308].includes(response.status)) {
    const next = new URL(response.headers.get('location'), url);
    if (next.hostname !== 'download.geofabrik.de') throw new Error('Unexpected map source');
    next.protocol = 'https:'; url = next.href; continue;
  }
  if (!response.ok) throw new Error(`OSM HTTP ${response.status}`);
  await pipeline(Readable.fromWeb(response.body), createWriteStream('infra/otp/data/cataluna.osm.pbf'));
  console.log(`OSM downloaded from ${url}`); process.exit(0);
}
throw new Error('Too many map redirects');
