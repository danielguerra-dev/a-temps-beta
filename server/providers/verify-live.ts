/** Explicit network verification command; never imported by the application or unit tests. */
import { mkdir, writeFile } from 'node:fs/promises';
import { fetchFgcAlerts, FGC_RECORDS_URL } from './fgc.ts';
import { fetchAmbAlerts, AMB_ALERTS_URL } from './amb.ts';
import { decodeAlerts, fetchBytes } from './gtfs-alerts.ts';

const observedAt = new Date().toISOString();
const feeds = await Promise.all([fetchFgcAlerts(), fetchAmbAlerts()]);
const report: Record<string, unknown> = {
  observedAt, purpose: 'Authentic responses observed during development, NOT runtime fallbacks or test fixtures.',
  feeds: feeds.map(feed => ({ ...feed, totalNormalizedAlerts: feed.incidents.length,
    effectCounts: Object.fromEntries([...new Set(feed.incidents.map(item => item.effect))].map(effect => [effect, feed.incidents.filter(item => item.effect === effect).length])),
    incidents: feed.incidents.slice(0, 2) })),
};
const fgcMetadata = await (await fetch('https://dadesobertes.fgc.cat/api/explore/v2.1/catalog/datasets/alerts-gtfs_realtime', {signal: AbortSignal.timeout(15000)})).json();
report.fgcMetadata = { url: 'https://dadesobertes.fgc.cat/api/explore/v2.1/catalog/datasets/alerts-gtfs_realtime', license: fgcMetadata.metas.default.license, licenseUrl: fgcMetadata.metas.default.license_url, modified: fgcMetadata.metas.default.modified, updateFrequency: fgcMetadata.metas.default.update_frequency };
report.endpoints = { fgc: FGC_RECORDS_URL, amb: AMB_ALERTS_URL };
const extraFeeds = [];
for (const name of ['trip-updates-gtfs_realtime', 'vehicle-positions-gtfs_realtime']) {
  const url = `https://dadesobertes.fgc.cat/api/explore/v2.1/catalog/datasets/${name}/records?limit=1`;
  const records = await (await fetch(url, {signal: AbortSignal.timeout(15000)})).json();
  const file = records.results[0].file.url;
  const data = decodeAlerts(await fetchBytes(file));
  extraFeeds.push({url, file, header: data.header, entityCount: data.entity?.length ?? 0});
}
const ambTrips = decodeAlerts(await fetchBytes('https://www.ambmobilitat.cat/transit/trips-updates/trips.bin'));
extraFeeds.push({url:'https://www.ambmobilitat.cat/transit/trips-updates/trips.bin',file:'',header:ambTrips.header,entityCount:ambTrips.entity?.length ?? 0});
report.otherRealtimeFeeds = extraFeeds;
const rodMetadata = await (await fetch('https://analisi.transparenciacatalunya.cat/api/views/ups9-rjhy.json', {signal: AbortSignal.timeout(15000)})).json();
const rodUrl = 'https://www.gencat.cat/rodalies/incidencies_rodalies_rss_ca_ES.xml';
const rodResponse = await fetch(rodUrl, {signal: AbortSignal.timeout(15000)});
const xml = await rodResponse.text();
report.rodalies = { metadataAssetType: rodMetadata.assetType, metadataRowsUpdatedAt: new Date(rodMetadata.rowsUpdatedAt * 1000).toISOString(), metadataViewModified: new Date(rodMetadata.viewLastModified * 1000).toISOString(), url: rodUrl, status: rodResponse.status,
  pubDate: xml.match(/<pubDate>([^<]+)/)?.[1], lastBuildDate:xml.match(/<lastBuildDate>([^<]+)/)?.[1], itemCount:(xml.match(/<item>/g) ?? []).length, sampleItems: [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0,2).map(match => match[1].trim()) };
const tmbUrl = 'https://developer.tmb.cat/assets/api-docs/v1/transit/swagger.json';
const tmb = await fetch(tmbUrl, {signal: AbortSignal.timeout(15000)});
const tmbJson = await tmb.json();
report.tmb = {schemaUrl:tmbUrl,schemaStatus:tmb.status,host:tmbJson.host,basePath:tmbJson.basePath,paths:Object.keys(tmbJson.paths ?? {}),security:tmbJson.security,securityDefinitions:tmbJson.securityDefinitions};
await mkdir('docs/evidence', {recursive:true});
await writeFile('docs/evidence/official-feeds-2026-12-06.json', JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({observedAt,feeds:feeds.map(feed=>({provider:feed.provider,state:feed.state,updatedAt:feed.updatedAt,count:feed.incidents.length})),otherRealtimeFeeds:extraFeeds,rodalies:report.rodalies,tmbSchemaStatus:tmb.status},null,2));
