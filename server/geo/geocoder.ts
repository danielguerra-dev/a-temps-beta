import type { Place } from '../../shared/types';
import { municipalityFor } from './coverage';
import { PlannerError } from '../planner/errors';
export const ICGC_URL = 'https://eines.icgc.cat/geocodificador/autocompletar';
export const fold = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
// Only this supplied, known Catalan/Spanish alias; never rewrite arbitrary place names.
export function canonicalQuery(q: string) { return /^san feliu(?: de llobregat)?$/i.test(fold(q)) ? 'Sant Feliu de Llobregat' : q.trim(); }
export async function normalizeGeocoder(data: any): Promise<Place[]> {
  if (!Array.isArray(data?.features)) throw new Error('Invalid ICGC response');
  const places: Place[] = [];
  for (const feature of data.features) {
    const p = feature.properties, coordinates = feature.geometry?.coordinates;
    if (feature.geometry?.type !== 'Point' || !Array.isArray(coordinates) || !p?.nom) continue;
    const [lon,lat] = coordinates;
    const municipality = await municipalityFor({lat,lon});
    if (!municipality) continue;
    const kind: Place['kind'] = p.layer === 'address' ? 'Adreça' : Number(p.addendum?.id_tipus) === 1 ? 'Municipi' : /^estaci[oó]/i.test(p.nom) ? 'Estació' : 'Lloc';
    places.push({id:`icgc:${p.layer}:${lon}:${lat}:${p.nom}`,name:p.etiqueta || p.nom,lat,lon,municipality,kind,source:ICGC_URL});
  }
  return places;
}
const cache = new Map<string,{at:number;places:Place[]}>();
const pending = new Map<string,Promise<Place[]>>();
export async function geocode(query: string, fetcher: typeof fetch = fetch): Promise<Place[]> {
  const q = canonicalQuery(query), key = fold(q), entry = cache.get(key);
  if (entry && Date.now()-entry.at < 300000) return entry.places;
  if (pending.has(key)) return pending.get(key)!;
  const task = (async()=>{
    try {
      const url = new URL(ICGC_URL); url.search = new URLSearchParams({text:q,layers:'topo1,topo2,address',size:'15'}).toString();
      const response = await fetcher(url,{signal:AbortSignal.timeout(8000)});
      if (!response.ok) throw new Error('ICGC unavailable');
      const places = await normalizeGeocoder(await response.json());
      if (cache.size >= 200) cache.delete(cache.keys().next().value!);
      cache.set(key,{at:Date.now(),places}); return places;
    } catch { throw new PlannerError('GEOCODER_UNAVAILABLE','El cercador ICGC no està disponible. Torna-ho a provar.'); }
    finally { pending.delete(key); }
  })();
  pending.set(key,task); return task;
}
export function rankPlaces(places: Place[], query: string): Place[] {
  const q = fold(canonicalQuery(query));
  const score = (p:Place) => (fold(p.name)===q?100:fold(p.name).startsWith(q)?50:0)+(p.kind==='Municipi'?10:p.kind==='Estació'?5:0);
  const result:Place[]=[];
  for (const place of [...places].sort((a,b)=>score(b)-score(a)||a.name.localeCompare(b.name,'ca'))) {
    if (!result.some(p=>fold(p.name)===fold(place.name)&&p.kind===place.kind&&Math.hypot(p.lat-place.lat,p.lon-place.lon)<0.00015)) result.push(place);
  }
  return result.slice(0,18);
}
