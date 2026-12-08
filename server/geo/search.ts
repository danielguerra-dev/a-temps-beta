import type { Place } from '../../shared/types.ts';
import { municipalityFor } from './coverage.ts';
import { PlannerError } from '../planner/errors.ts';
import { geocode, rankPlaces, canonicalQuery } from './geocoder';

export const STOPS_URL = 'https://dadesobertes.fgc.cat/api/explore/v2.1/catalog/datasets/gtfs_stops/records';
type StopRecord = { stop_id: string; stop_name: string; stop_coordinates: {lat: number; lon: number} };
let cache: { places: Place[]; at: number } | undefined;
let pending: Promise<Place[]> | undefined;
const fold = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('ca').trim();

export async function fetchStops(fetcher: typeof fetch = fetch): Promise<Place[]> {
  const records: StopRecord[] = [];
  for (let offset = 0; offset < 2000; offset += 100) {
    const response = await fetcher(`${STOPS_URL}?limit=100&offset=${offset}&order_by=stop_id`, { signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error(`FGC stops HTTP ${response.status}`);
    const body = await response.json() as { total_count?: number; results?: StopRecord[] };
    if (!Array.isArray(body.results) || !Number.isInteger(body.total_count)) throw new Error('Invalid FGC stops schema');
    records.push(...body.results);
    if (offset + body.results.length >= body.total_count!) break;
    if (!body.results.length || offset === 1900) throw new Error('Incomplete FGC stop catalogue');
  }
  const places: Place[] = [];
  for (const record of records) {
    if (typeof record.stop_id !== 'string' || typeof record.stop_name !== 'string' || !record.stop_coordinates) continue;
    const municipality = await municipalityFor(record.stop_coordinates);
    if (municipality) places.push({id:`fgc:${record.stop_id}`,name:record.stop_name,...record.stop_coordinates,municipality,source:STOPS_URL});
  }
  if (!places.length) throw new Error('No valid AMB stops in the official response');
  return places;
}

async function catalogue() {
  if (cache && Date.now() - cache.at < 3600000) return cache.places;
  pending ??= fetchStops().then(places => { cache = {places,at:Date.now()}; return places; })
    .catch(() => { throw new PlannerError('SEARCH_UNAVAILABLE', 'El catàleg oficial de parades FGC no està disponible. Torna-ho a provar.'); })
    .finally(() => { pending = undefined; });
  return pending;
}

export async function searchFgcPlaces(query: string): Promise<Place[]> {
  const text = fold(query).slice(0,100);
  if (text.length < 2) return [];
  const places = (await catalogue()).filter(place => fold(`${place.name} ${place.municipality}`).includes(text));
  // FGC exposes platforms as distinct stops at identical coordinates. Keep one search result per place.
  const seen = new Set<string>();
  return places.filter(place => {
    const key = `${place.name}|${place.lat.toFixed(5)}|${place.lon.toFixed(5)}`;
    if (seen.has(key)) return false; seen.add(key); return true;
  }).sort((a,b) => Number(fold(b.name).startsWith(text)) - Number(fold(a.name).startsWith(text)) || a.name.localeCompare(b.name,'ca')).slice(0,12);
}

export async function searchPlaces(query: string): Promise<Place[]> {
  if (query.trim().length < 2) return [];
  const [geo,stops] = await Promise.allSettled([geocode(query),searchFgcPlaces(canonicalQuery(query))]);
  // Never silently label incomplete geocoding as full geographic coverage.
  if (geo.status === 'rejected') throw geo.reason;
  return rankPlaces([...geo.value,...(stops.status==='fulfilled'?stops.value.map(p=>({...p,kind:'Estació' as const})):[])],query);
}
